const config = require("../config/config")
const db = require("../utils/database")
const Helpers = require("../utils/helpers")

class WelcomeSystem {
  constructor(bot) {
    this.bot = bot
    this.init()
  }

  init() {
    // Listen for new members
    this.bot.on("new_chat_members", (msg) => this.handleNewMembers(msg))

    // Listen for members leaving
    this.bot.on("left_chat_member", (msg) => this.handleMemberLeft(msg))

    // Listen for service messages (join/leave notifications)
    this.bot.on("message", (msg) => this.handleServiceMessage(msg))
  }

  async handleNewMembers(msg) {
    try {
      const chatId = msg.chat.id
      const groupData = await db.getGroup(chatId)
      const settings = groupData?.settings || config.DEFAULT_GROUP_SETTINGS

      for (const newMember of msg.new_chat_members) {
        // Skip bots (except our bot)
        if (newMember.is_bot && newMember.id !== this.bot.options.polling.params.allowed_updates) {
          continue
        }

        // Save user data
        await db.saveUser(newMember.id, {
          id: newMember.id,
          username: newMember.username,
          first_name: newMember.first_name,
          last_name: newMember.last_name,
          joinedAt: Date.now(),
        })

        // Mute new members if enabled
        if (settings.muteNewMembers) {
          await this.muteNewMember(chatId, newMember.id)
        }

        // Send welcome message
        if (settings.welcomeMessage) {
          await this.sendWelcomeMessage(chatId, newMember, settings.welcomeMessage)
        }

        // Check for potential spam bots
        await this.checkSpamBot(msg, newMember)
      }

      // Delete join message if enabled
      if (settings.deleteJoinMessages) {
        setTimeout(async () => {
          try {
            await this.bot.deleteMessage(chatId, msg.message_id)
          } catch (error) {
            // Ignore deletion errors
          }
        }, 5000)
      }
    } catch (error) {
      console.error("New member handler error:", error)
    }
  }

  async handleMemberLeft(msg) {
    try {
      const chatId = msg.chat.id
      const groupData = await db.getGroup(chatId)
      const settings = groupData?.settings || config.DEFAULT_GROUP_SETTINGS

      // Delete leave message if enabled
      if (settings.deleteJoinMessages) {
        setTimeout(async () => {
          try {
            await this.bot.deleteMessage(chatId, msg.message_id)
          } catch (error) {
            // Ignore deletion errors
          }
        }, 5000)
      }

      console.log(`User ${msg.left_chat_member.id} left chat ${chatId}`)
    } catch (error) {
      console.error("Member left handler error:", error)
    }
  }

  async handleServiceMessage(msg) {
    try {
      // Handle other service messages if needed
      if (msg.group_chat_created || msg.supergroup_chat_created) {
        await this.handleGroupCreated(msg)
      }
    } catch (error) {
      console.error("Service message handler error:", error)
    }
  }

  async muteNewMember(chatId, userId) {
    try {
      await this.bot.restrictChatMember(chatId, userId, {
        permissions: {
          can_send_messages: false,
          can_send_media_messages: false,
          can_send_polls: false,
          can_send_other_messages: false,
          can_add_web_page_previews: false,
          can_change_info: false,
          can_invite_users: false,
          can_pin_messages: false,
        },
        until_date: Math.floor(Date.now() / 1000) + 5 * 60, // 5 minutes
      })

      // Send instructions to unmute
      const instructions = `New member ${Helpers.formatUserLink({ id: userId, first_name: "User" })} has been temporarily muted for 5 minutes as a security measure. Please read the rules and you'll be able to chat soon.`

      const instructionMsg = await this.bot.sendMessage(chatId, instructions, { parse_mode: "Markdown" })

      // Delete instruction message after 30 seconds
      setTimeout(async () => {
        try {
          await this.bot.deleteMessage(chatId, instructionMsg.message_id)
        } catch (error) {
          // Ignore deletion errors
        }
      }, 30000)
    } catch (error) {
      console.error("Mute new member error:", error)
    }
  }

  async sendWelcomeMessage(chatId, newMember, welcomeMessage) {
    try {
      // Replace placeholders in welcome message
      const message = welcomeMessage
        .replace("{name}", newMember.first_name)
        .replace("{username}", newMember.username ? `@${newMember.username}` : newMember.first_name)
        .replace("{mention}", Helpers.formatUserLink(newMember))

      const welcomeMsg = await this.bot.sendMessage(chatId, message, { parse_mode: "Markdown" })

      // Delete welcome message after 2 minutes
      setTimeout(
        async () => {
          try {
            await this.bot.deleteMessage(chatId, welcomeMsg.message_id)
          } catch (error) {
            // Ignore deletion errors
          }
        },
        2 * 60 * 1000,
      )
    } catch (error) {
      console.error("Send welcome message error:", error)
    }
  }

  async checkSpamBot(msg, newMember) {
    try {
      // Check for suspicious patterns
      const suspiciousPatterns = [
        // No profile picture and generic name
        !newMember.username && newMember.first_name.match(/^[A-Z][a-z]+\s[A-Z][a-z]+$/),
        // Very new account (if we can detect)
        newMember.first_name.includes("http"),
        // Common spam bot names
        ["crypto", "bitcoin", "trading", "investment", "forex"].some((word) =>
          newMember.first_name.toLowerCase().includes(word),
        ),
      ]

      const suspiciousCount = suspiciousPatterns.filter(Boolean).length

      if (suspiciousCount >= 2) {
        // Auto-ban potential spam bot
        await this.bot.banChatMember(msg.chat.id, newMember.id)

        const banText = `*Potential spam bot detected and banned*\n\nUser: ${Helpers.formatUserLink(newMember)}\nReason: Suspicious account patterns`
        await this.bot.sendMessage(msg.chat.id, banText, { parse_mode: "Markdown" })

        console.log(`Potential spam bot ${newMember.id} auto-banned from ${msg.chat.id}`)
      }
    } catch (error) {
      console.error("Check spam bot error:", error)
    }
  }

  async handleGroupCreated(msg) {
    try {
      const chatId = msg.chat.id

      // Initialize group data
      await db.saveGroup(chatId, {
        id: chatId,
        title: msg.chat.title,
        type: msg.chat.type,
        joinedAt: Date.now(),
        settings: config.DEFAULT_GROUP_SETTINGS,
      })

      // Send initial setup message
      const setupText = `*Welcome to your new group!*

I'm your group management bot. Here's what I can do:

• Moderate spam and flooding
• Welcome new members
• Warn and ban troublemakers
• Manage group settings
• And much more!

Use /help to see all available commands.
Use /settings to configure group preferences.

Make sure to promote me to admin with the necessary permissions!`

      await this.bot.sendMessage(chatId, setupText, { parse_mode: "Markdown" })

      console.log(`Bot added to new group: ${chatId} (${msg.chat.title})`)
    } catch (error) {
      console.error("Group created handler error:", error)
    }
  }
}

module.exports = WelcomeSystem
