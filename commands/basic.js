const config = require("../config/config")
const db = require("../utils/database")
const Helpers = require("../utils/helpers")

class BasicCommands {
  constructor(bot) {
    this.bot = bot
    this.registerCommands()
  }

  registerCommands() {
    // Start command
    this.bot.onText(/\/start/, (msg) => this.handleStart(msg))

    // Help command
    this.bot.onText(/\/help/, (msg) => this.handleHelp(msg))

    // Info command
    this.bot.onText(/\/info/, (msg) => this.handleInfo(msg))

    // Rules command
    this.bot.onText(/\/rules/, (msg) => this.handleRules(msg))

    // ID command
    this.bot.onText(/\/id/, (msg) => this.handleId(msg))

    // Stats command
    this.bot.onText(/\/stats/, (msg) => this.handleStats(msg))
  }

  async handleStart(msg) {
    const chatId = msg.chat.id
    const userId = msg.from.id

    try {
      // Save user data
      await db.saveUser(userId, {
        id: userId,
        username: msg.from.username,
        first_name: msg.from.first_name,
        last_name: msg.from.last_name,
        joinedAt: Date.now(),
      })

      if (Helpers.isGroupChat(msg.chat)) {
        // Group start message
        const welcomeText = `Hello! I'm a group management bot. Use /help to see available commands.`
        await this.bot.sendMessage(chatId, welcomeText)
      } else {
        // Private start message
        const privateText = `Welcome! I'm a Telegram group management bot.

Add me to your group and make me an admin to start using my features.

Use /help to see all available commands.`

        await this.bot.sendMessage(chatId, privateText)
      }
    } catch (error) {
      console.error("Start command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred. Please try again.")
    }
  }

  async handleHelp(msg) {
    const chatId = msg.chat.id
    const userId = msg.from.id

    try {
      const isGroup = Helpers.isGroupChat(msg.chat)
      const isAdmin = isGroup ? await Helpers.isAdmin(this.bot, chatId, userId) : false
      const isSuperAdmin = Helpers.isSuperAdmin(userId)

      let helpText = `*Available Commands:*

*Basic Commands:*
/start - Start the bot
/help - Show this help message
/info - Show group/user information
/rules - Show group rules
/id - Get user/chat ID
/stats - Show group statistics

`

      if (isAdmin || isSuperAdmin) {
        helpText += `*Admin Commands:*
/ban - Ban a user
/unban - Unban a user
/kick - Kick a user
/mute - Mute a user
/unmute - Unmute a user
/warn - Warn a user
/unwarn - Remove warning
/pin - Pin a message
/unpin - Unpin messages
/delete - Delete a message
/purge - Delete multiple messages
/lock - Lock the chat
/unlock - Unlock the chat
/promote - Promote user to admin
/demote - Demote admin to user

*Settings Commands:*
/settings - Show group settings
/setwelcome - Set welcome message
/setlang - Set language
/setrules - Set group rules

`
      }

      if (isSuperAdmin) {
        helpText += `*Super Admin Commands:*
/broadcast - Send message to all groups
/globalban - Global ban user
/globalunban - Remove global ban
/backup - Backup bot data
/restore - Restore bot data

`
      }

      helpText += `*Usage Examples:*
\`/ban @username reason\` - Ban user with reason
\`/mute 123456789 1h\` - Mute user for 1 hour
\`/warn @user spamming\` - Warn user for spamming

*Time formats:* 1s, 5m, 2h, 3d (seconds, minutes, hours, days)`

      await this.bot.sendMessage(chatId, helpText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Help command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while showing help.")
    }
  }

  async handleInfo(msg) {
    const chatId = msg.chat.id

    try {
      if (Helpers.isGroupChat(msg.chat)) {
        // Group info
        const chat = await this.bot.getChat(chatId)
        const membersCount = await this.bot.getChatMembersCount(chatId)
        const admins = await this.bot.getChatAdministrators(chatId)

        const groupData = await db.getGroup(chatId)

        let infoText = `*Group Information:*

*Name:* ${Helpers.escapeMarkdown(chat.title)}
*ID:* \`${chatId}\`
*Type:* ${chat.type}
*Members:* ${membersCount}
*Admins:* ${admins.length}
`

        if (chat.description) {
          infoText += `*Description:* ${Helpers.escapeMarkdown(chat.description)}\n`
        }

        if (chat.username) {
          infoText += `*Username:* @${chat.username}\n`
        }

        if (groupData) {
          infoText += `*Bot joined:* ${new Date(groupData.joinedAt || 0).toLocaleDateString()}\n`
        }

        await this.bot.sendMessage(chatId, infoText, { parse_mode: "Markdown" })
      } else {
        // User info
        const user = msg.from
        const userData = await db.getUser(user.id)

        let infoText = `*Your Information:*

*Name:* ${Helpers.escapeMarkdown(user.first_name + (user.last_name ? ` ${user.last_name}` : ""))}
*ID:* \`${user.id}\`
`

        if (user.username) {
          infoText += `*Username:* @${user.username}\n`
        }

        if (userData && userData.joinedAt) {
          infoText += `*First seen:* ${new Date(userData.joinedAt).toLocaleDateString()}\n`
        }

        await this.bot.sendMessage(chatId, infoText, { parse_mode: "Markdown" })
      }
    } catch (error) {
      console.error("Info command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting information.")
    }
  }

  async handleRules(msg) {
    const chatId = msg.chat.id

    try {
      if (!Helpers.isGroupChat(msg.chat)) {
        await this.bot.sendMessage(chatId, "This command can only be used in groups.")
        return
      }

      const groupData = await db.getGroup(chatId)
      const rules = groupData?.rules || "No rules have been set for this group."

      const rulesText = `*Group Rules:*

${rules}`

      await this.bot.sendMessage(chatId, rulesText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Rules command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting rules.")
    }
  }

  async handleId(msg) {
    const chatId = msg.chat.id
    const userId = msg.from.id

    try {
      let idText = `*Your ID:* \`${userId}\`\n`

      if (Helpers.isGroupChat(msg.chat)) {
        idText += `*Group ID:* \`${chatId}\`\n`
      }

      // If replying to a message, show that user's ID too
      if (msg.reply_to_message && msg.reply_to_message.from) {
        const repliedUser = msg.reply_to_message.from
        idText += `*Replied User ID:* \`${repliedUser.id}\`\n`
        idText += `*Replied User:* ${Helpers.formatUser(repliedUser)}\n`
      }

      await this.bot.sendMessage(chatId, idText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("ID command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting ID.")
    }
  }

  async handleStats(msg) {
    const chatId = msg.chat.id

    try {
      if (!Helpers.isGroupChat(msg.chat)) {
        await this.bot.sendMessage(chatId, "This command can only be used in groups.")
        return
      }

      const membersCount = await this.bot.getChatMembersCount(chatId)
      const admins = await this.bot.getChatAdministrators(chatId)
      const groupData = await db.getGroup(chatId)

      let statsText = `*Group Statistics:*

*Total Members:* ${membersCount}
*Administrators:* ${admins.length}
*Regular Members:* ${membersCount - admins.length}
`

      if (groupData) {
        const settings = groupData.settings || config.DEFAULT_GROUP_SETTINGS
        statsText += `
*Bot Settings:*
*Anti-spam:* ${settings.antiSpam ? "Enabled" : "Disabled"}
*Anti-flood:* ${settings.antiFlood ? "Enabled" : "Disabled"}
*Delete join messages:* ${settings.deleteJoinMessages ? "Yes" : "No"}
*Mute new members:* ${settings.muteNewMembers ? "Yes" : "No"}
*Allow links:* ${settings.allowLinks ? "Yes" : "No"}
`

        if (groupData.joinedAt) {
          statsText += `*Bot added:* ${new Date(groupData.joinedAt).toLocaleDateString()}\n`
        }
      }

      await this.bot.sendMessage(chatId, statsText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Stats command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting statistics.")
    }
  }
}

module.exports = BasicCommands
