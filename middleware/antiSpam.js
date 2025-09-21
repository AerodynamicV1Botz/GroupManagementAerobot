const config = require("../config/config")
const db = require("../utils/database")
const Helpers = require("../utils/helpers")

class AntiSpam {
  constructor(bot) {
    this.bot = bot
    this.messageHistory = new Map() // userId -> messages[]
    this.floodProtection = new Map() // userId -> { count, lastMessage }
    this.linkPattern = /(https?:\/\/[^\s]+)/gi
    this.spamWords = [
      "spam",
      "scam",
      "free money",
      "click here",
      "buy now",
      "limited time",
      "act now",
      "urgent",
      "congratulations",
    ]

    this.init()
  }

  init() {
    // Listen to all messages for spam detection
    this.bot.on("message", (msg) => this.checkMessage(msg))

    // Clean up old data every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000)
  }

  async checkMessage(msg) {
    try {
      // Skip if not a group or if user is admin
      if (!Helpers.isGroupChat(msg.chat)) return
      if (await Helpers.isAdmin(this.bot, msg.chat.id, msg.from.id)) return
      if (Helpers.isSuperAdmin(msg.from.id)) return

      const chatId = msg.chat.id
      const userId = msg.from.id
      const groupData = await db.getGroup(chatId)
      const settings = groupData?.settings || config.DEFAULT_GROUP_SETTINGS

      // Check if anti-spam is enabled
      if (!settings.antiSpam && !settings.antiFlood) return

      let shouldDelete = false
      let reason = ""

      // Anti-flood protection
      if (settings.antiFlood && this.checkFlood(userId, msg.text)) {
        shouldDelete = true
        reason = "Flooding"
      }

      // Link spam detection
      if (!shouldDelete && !settings.allowLinks && this.containsLinks(msg.text)) {
        shouldDelete = true
        reason = "Unauthorized links"
      }

      // Spam word detection
      if (!shouldDelete && settings.antiSpam && this.containsSpamWords(msg.text)) {
        shouldDelete = true
        reason = "Spam content"
      }

      // Forwarded message detection
      if (!shouldDelete && !settings.allowForwarding && msg.forward_from) {
        shouldDelete = true
        reason = "Forwarded messages not allowed"
      }

      // Duplicate message detection
      if (!shouldDelete && settings.antiSpam && this.isDuplicateMessage(userId, msg.text)) {
        shouldDelete = true
        reason = "Duplicate message"
      }

      if (shouldDelete) {
        await this.handleSpam(msg, reason)
      } else {
        // Store message for duplicate detection
        this.storeMessage(userId, msg.text)
      }
    } catch (error) {
      console.error("Anti-spam check error:", error)
    }
  }

  checkFlood(userId, text) {
    const now = Date.now()
    const userKey = userId.toString()

    if (!this.floodProtection.has(userKey)) {
      this.floodProtection.set(userKey, { count: 1, lastMessage: now, messages: [text] })
      return false
    }

    const userData = this.floodProtection.get(userKey)

    // Reset if more than 10 seconds passed
    if (now - userData.lastMessage > 10000) {
      userData.count = 1
      userData.messages = [text]
      userData.lastMessage = now
      return false
    }

    userData.count++
    userData.messages.push(text)
    userData.lastMessage = now

    // Check for flood (more than 5 messages in 10 seconds)
    if (userData.count > 5) {
      return true
    }

    // Check for repeated messages
    const recentMessages = userData.messages.slice(-3)
    if (recentMessages.length >= 3 && recentMessages.every((msg) => msg === recentMessages[0])) {
      return true
    }

    return false
  }

  containsLinks(text) {
    if (!text) return false
    return this.linkPattern.test(text)
  }

  containsSpamWords(text) {
    if (!text) return false
    const lowerText = text.toLowerCase()
    return this.spamWords.some((word) => lowerText.includes(word))
  }

  isDuplicateMessage(userId, text) {
    if (!text || text.length < 10) return false // Skip short messages

    const userKey = userId.toString()
    if (!this.messageHistory.has(userKey)) {
      return false
    }

    const userMessages = this.messageHistory.get(userKey)
    return userMessages.some((msg) => msg.text === text && Date.now() - msg.timestamp < 60000)
  }

  storeMessage(userId, text) {
    if (!text) return

    const userKey = userId.toString()
    const now = Date.now()

    if (!this.messageHistory.has(userKey)) {
      this.messageHistory.set(userKey, [])
    }

    const userMessages = this.messageHistory.get(userKey)
    userMessages.push({ text, timestamp: now })

    // Keep only last 10 messages
    if (userMessages.length > 10) {
      userMessages.shift()
    }
  }

  async handleSpam(msg, reason) {
    try {
      const chatId = msg.chat.id
      const userId = msg.from.id

      // Delete the spam message
      await this.bot.deleteMessage(chatId, msg.message_id)

      // Add warning
      await db.addWarning(chatId, userId, `Auto-moderation: ${reason}`, "system")
      const warnings = await db.getWarnings(chatId, userId)

      // Get group settings
      const groupData = await db.getGroup(chatId)
      const maxWarnings = groupData?.settings?.maxWarnings || config.DEFAULT_GROUP_SETTINGS.maxWarnings

      // Auto-ban if max warnings reached
      if (warnings.length >= maxWarnings) {
        await this.bot.banChatMember(chatId, userId)
        await db.clearWarnings(chatId, userId)

        const banText = `*Auto-Ban*\n\nUser ${Helpers.formatUserLink(msg.from)} has been banned for reaching maximum warnings.\n*Reason:* ${reason}`
        await this.bot.sendMessage(chatId, banText, { parse_mode: "Markdown" })
      } else {
        // Send warning message
        const warnText = `*Auto-Warning*\n\nUser ${Helpers.formatUserLink(msg.from)} warned for: ${reason}\n*Warnings:* ${warnings.length}/${maxWarnings}`
        const warningMsg = await this.bot.sendMessage(chatId, warnText, { parse_mode: "Markdown" })

        // Delete warning message after 10 seconds
        setTimeout(async () => {
          try {
            await this.bot.deleteMessage(chatId, warningMsg.message_id)
          } catch (error) {
            // Ignore deletion errors
          }
        }, 10000)
      }

      console.log(`Spam detected from user ${userId} in chat ${chatId}: ${reason}`)
    } catch (error) {
      console.error("Handle spam error:", error)
    }
  }

  cleanup() {
    const now = Date.now()
    const maxAge = 30 * 60 * 1000 // 30 minutes

    // Clean message history
    for (const [userId, messages] of this.messageHistory.entries()) {
      const validMessages = messages.filter((msg) => now - msg.timestamp < maxAge)
      if (validMessages.length === 0) {
        this.messageHistory.delete(userId)
      } else {
        this.messageHistory.set(userId, validMessages)
      }
    }

    // Clean flood protection
    for (const [userId, data] of this.floodProtection.entries()) {
      if (now - data.lastMessage > maxAge) {
        this.floodProtection.delete(userId)
      }
    }
  }
}

module.exports = AntiSpam
