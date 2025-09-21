const config = require("../config/config")
const db = require("../utils/database")
const Helpers = require("../utils/helpers")

class UserCommands {
  constructor(bot) {
    this.bot = bot
    this.registerCommands()
  }

  registerCommands() {
    // User profile commands
    this.bot.onText(/\/profile/, (msg) => this.handleProfile(msg))
    this.bot.onText(/\/mywarnings/, (msg) => this.handleMyWarnings(msg))
    this.bot.onText(/\/admins/, (msg) => this.handleAdmins(msg))
    this.bot.onText(/\/report/, (msg) => this.handleReport(msg))

    // Utility commands
    this.bot.onText(/\/ping/, (msg) => this.handlePing(msg))
    this.bot.onText(/\/time/, (msg) => this.handleTime(msg))
    this.bot.onText(/\/version/, (msg) => this.handleVersion(msg))
  }

  async handleProfile(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    try {
      let targetUser
      let userId

      // Check if looking up another user (admin only in groups)
      if (args.length > 0 && Helpers.isGroupChat(msg.chat)) {
        const isAdmin = await Helpers.isAdmin(this.bot, chatId, msg.from.id)
        if (!isAdmin && !Helpers.isSuperAdmin(msg.from.id)) {
          await this.bot.sendMessage(chatId, "You can only view your own profile.")
          return
        }

        targetUser = Helpers.extractUser(msg, args)
        if (!targetUser) {
          await this.bot.sendMessage(chatId, "User not found.")
          return
        }
        userId = targetUser.id
      } else {
        // Show own profile
        targetUser = { user: msg.from, id: msg.from.id }
        userId = msg.from.id
      }

      const userData = await db.getUser(userId)
      const user = targetUser.user || userData || { id: userId, first_name: "Unknown" }

      let profileText = `*👤 User Profile*\n\n`
      profileText += `*Name:* ${Helpers.escapeMarkdown(user.first_name + (user.last_name ? ` ${user.last_name}` : ""))}\n`

      if (user.username) {
        profileText += `*Username:* @${user.username}\n`
      }

      profileText += `*ID:* \`${userId}\`\n`

      if (userData && userData.joinedAt) {
        profileText += `*First seen:* ${new Date(userData.joinedAt).toLocaleDateString()}\n`
      }

      // Group-specific info
      if (Helpers.isGroupChat(msg.chat)) {
        const isAdmin = await Helpers.isAdmin(this.bot, chatId, userId)
        const isOwner = await Helpers.isOwner(this.bot, chatId, userId)

        if (isOwner) {
          profileText += `*Role:* Group Owner\n`
        } else if (isAdmin) {
          profileText += `*Role:* Administrator\n`
        } else {
          profileText += `*Role:* Member\n`
        }

        // Show warnings
        const warnings = await db.getWarnings(chatId, userId)
        profileText += `*Warnings:* ${warnings.length}\n`

        // Show member status
        try {
          const member = await this.bot.getChatMember(chatId, userId)
          const joinDate = member.until_date ? new Date(member.until_date * 1000).toLocaleDateString() : "N/A"
          profileText += `*Status:* ${member.status}\n`
        } catch (error) {
          profileText += `*Status:* Unknown\n`
        }
      }

      await this.bot.sendMessage(chatId, profileText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Profile command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting profile.")
    }
  }

  async handleMyWarnings(msg) {
    const chatId = msg.chat.id
    const userId = msg.from.id

    try {
      if (!Helpers.isGroupChat(msg.chat)) {
        await this.bot.sendMessage(chatId, "This command can only be used in groups.")
        return
      }

      const warnings = await db.getWarnings(chatId, userId)

      if (warnings.length === 0) {
        await this.bot.sendMessage(chatId, "You have no warnings in this group.")
        return
      }

      let warningsText = `*⚠️ Your Warnings:*\n\n`

      warnings.forEach((warning, index) => {
        const date = new Date(warning.timestamp).toLocaleDateString()
        warningsText += `${index + 1}. ${Helpers.escapeMarkdown(warning.reason)}\n`
        warningsText += `   Date: ${date}\n\n`
      })

      const groupData = await db.getGroup(chatId)
      const maxWarnings = groupData?.settings?.maxWarnings || config.DEFAULT_GROUP_SETTINGS.maxWarnings

      warningsText += `*Total:* ${warnings.length}/${maxWarnings} warnings`

      await this.bot.sendMessage(chatId, warningsText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("My warnings command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting your warnings.")
    }
  }

  async handleAdmins(msg) {
    const chatId = msg.chat.id

    try {
      if (!Helpers.isGroupChat(msg.chat)) {
        await this.bot.sendMessage(chatId, "This command can only be used in groups.")
        return
      }

      const admins = await this.bot.getChatAdministrators(chatId)

      let adminText = `*👑 Group Administrators:*\n\n`

      admins.forEach((admin, index) => {
        const user = admin.user
        const name = user.first_name + (user.last_name ? ` ${user.last_name}` : "")
        const username = user.username ? `@${user.username}` : ""
        const status = admin.status === "creator" ? "👑 Owner" : "⭐ Admin"

        adminText += `${index + 1}. ${Helpers.escapeMarkdown(name)} ${username}\n`
        adminText += `   ${status}\n\n`
      })

      await this.bot.sendMessage(chatId, adminText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Admins command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting administrators.")
    }
  }

  async handleReport(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    try {
      if (!Helpers.isGroupChat(msg.chat)) {
        await this.bot.sendMessage(chatId, "This command can only be used in groups.")
        return
      }

      if (!msg.reply_to_message) {
        await this.bot.sendMessage(chatId, "Please reply to the message you want to report.")
        return
      }

      const reason = args.join(" ") || "No reason provided"
      const reportedUser = msg.reply_to_message.from

      if (reportedUser.id === msg.from.id) {
        await this.bot.sendMessage(chatId, "You cannot report yourself.")
        return
      }

      if (await Helpers.isAdmin(this.bot, chatId, reportedUser.id)) {
        await this.bot.sendMessage(chatId, "You cannot report an administrator.")
        return
      }

      // Get all admins
      const admins = await this.bot.getChatAdministrators(chatId)

      const reportText = `*🚨 New Report*

*Group:* ${Helpers.escapeMarkdown(msg.chat.title)}
*Reported by:* ${Helpers.formatUserLink(msg.from)}
*Reported user:* ${Helpers.formatUserLink(reportedUser)}
*Reason:* ${Helpers.escapeMarkdown(reason)}
*Message:* ${Helpers.escapeMarkdown(Helpers.truncate(msg.reply_to_message.text || "[Media/Sticker]", 100))}

*Time:* ${new Date().toLocaleString()}`

      // Send report to all admins
      let notifiedAdmins = 0
      for (const admin of admins) {
        if (admin.user.is_bot) continue

        try {
          await this.bot.sendMessage(admin.user.id, reportText, { parse_mode: "Markdown" })
          notifiedAdmins++
        } catch (error) {
          // Admin might have blocked the bot or disabled private messages
        }
      }

      await this.bot.sendMessage(chatId, `Report sent to ${notifiedAdmins} administrator(s).`)

      // Delete the report command
      setTimeout(async () => {
        try {
          await this.bot.deleteMessage(chatId, msg.message_id)
        } catch (error) {
          // Ignore deletion errors
        }
      }, 5000)

      console.log(`Report sent by ${msg.from.id} against ${reportedUser.id} in ${chatId}: ${reason}`)
    } catch (error) {
      console.error("Report command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while sending the report.")
    }
  }

  async handlePing(msg) {
    const chatId = msg.chat.id

    try {
      const start = Date.now()
      const sentMsg = await this.bot.sendMessage(chatId, "Pinging...")
      const end = Date.now()

      const pingTime = end - start
      await this.bot.editMessageText(`🏓 Pong! ${pingTime}ms`, {
        chat_id: chatId,
        message_id: sentMsg.message_id,
      })
    } catch (error) {
      console.error("Ping command error:", error)
      await this.bot.sendMessage(chatId, "Pong!")
    }
  }

  async handleTime(msg) {
    const chatId = msg.chat.id

    try {
      const now = new Date()
      const timeText = `*🕐 Current Time*

*UTC:* ${now.toUTCString()}
*Local:* ${now.toLocaleString()}
*Timestamp:* ${now.getTime()}`

      await this.bot.sendMessage(chatId, timeText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Time command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting time.")
    }
  }

  async handleVersion(msg) {
    const chatId = msg.chat.id

    try {
      const versionText = `*🤖 Bot Information*

*Version:* 1.0.0
*Node.js:* ${process.version}
*Platform:* ${process.platform}
*Uptime:* ${this.getUptime()}

*Features:*
• Advanced moderation
• Anti-spam protection
• Welcome system
• Warning system
• Group settings
• User management

*Developer:* Your Name
*Source:* Open Source`

      await this.bot.sendMessage(chatId, versionText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Version command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting version info.")
    }
  }

  getUptime() {
    const uptime = process.uptime()
    const days = Math.floor(uptime / 86400)
    const hours = Math.floor((uptime % 86400) / 3600)
    const minutes = Math.floor((uptime % 3600) / 60)

    if (days > 0) return `${days}d ${hours}h ${minutes}m`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }
}

module.exports = UserCommands
      
