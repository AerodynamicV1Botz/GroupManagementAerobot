const config = require("../config/config")
const db = require("../utils/database")
const Helpers = require("../utils/helpers")

class SettingsCommands {
  constructor(bot) {
    this.bot = bot
    this.registerCommands()
  }

  registerCommands() {
    // Settings commands
    this.bot.onText(/\/settings/, (msg) => this.handleSettings(msg))
    this.bot.onText(/\/setwelcome/, (msg) => this.handleSetWelcome(msg))
    this.bot.onText(/\/setrules/, (msg) => this.handleSetRules(msg))
    this.bot.onText(/\/setlang/, (msg) => this.handleSetLanguage(msg))

    // Toggle commands
    this.bot.onText(/\/toggle/, (msg) => this.handleToggle(msg))
  }

  async checkPermissions(msg) {
    const chatId = msg.chat.id
    const userId = msg.from.id

    if (!Helpers.isGroupChat(msg.chat)) {
      await this.bot.sendMessage(chatId, "This command can only be used in groups.")
      return false
    }

    const isSuperAdmin = Helpers.isSuperAdmin(userId)
    if (isSuperAdmin) return true

    const isAdmin = await Helpers.isAdmin(this.bot, chatId, userId)
    if (!isAdmin) {
      await this.bot.sendMessage(chatId, "You need to be an admin to use this command.")
      return false
    }

    return true
  }

  async handleSettings(msg) {
    const chatId = msg.chat.id

    if (!(await this.checkPermissions(msg))) return

    try {
      const groupData = await db.getGroup(chatId)
      const settings = groupData?.settings || config.DEFAULT_GROUP_SETTINGS

      const settingsText = `*Group Settings:*

*Welcome & Moderation:*
• Welcome message: ${settings.welcomeMessage ? "Set" : "Not set"}
• Anti-spam: ${settings.antiSpam ? "✅" : "❌"}
• Anti-flood: ${settings.antiFlood ? "✅" : "❌"}
• Delete join messages: ${settings.deleteJoinMessages ? "✅" : "❌"}
• Mute new members: ${settings.muteNewMembers ? "✅" : "❌"}

*Content Control:*
• Allow links: ${settings.allowLinks ? "✅" : "❌"}
• Allow forwarding: ${settings.allowForwarding ? "✅" : "❌"}
• Max warnings: ${settings.maxWarnings}

*Commands to modify settings:*
/setwelcome <message> - Set welcome message
/setrules <rules> - Set group rules
/toggle <setting> - Toggle a setting

*Available toggles:*
antispam, antiflood, deletejoin, mutenew, links, forwarding

*Example:* \`/toggle antispam\` - Toggle anti-spam protection`

      await this.bot.sendMessage(chatId, settingsText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Settings command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting settings.")
    }
  }

  async handleSetWelcome(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

    try {
      const welcomeMessage = args.join(" ")

      if (!welcomeMessage) {
        const helpText = `*Set Welcome Message*

Usage: \`/setwelcome <message>\`

*Available placeholders:*
• {name} - User's first name
• {username} - User's username (or first name if no username)
• {mention} - Clickable mention of the user

*Example:*
\`/setwelcome Welcome {mention}! Please read the rules and enjoy your stay.\`

To disable welcome message: \`/setwelcome off\``

        await this.bot.sendMessage(chatId, helpText, { parse_mode: "Markdown" })
        return
      }

      const groupData = (await db.getGroup(chatId)) || {}
      const settings = groupData.settings || config.DEFAULT_GROUP_SETTINGS

      if (welcomeMessage.toLowerCase() === "off") {
        settings.welcomeMessage = null
        await db.saveGroup(chatId, { settings })
        await this.bot.sendMessage(chatId, "Welcome message disabled.")
      } else {
        settings.welcomeMessage = welcomeMessage
        await db.saveGroup(chatId, { settings })
        await this.bot.sendMessage(chatId, `Welcome message set to:\n\n${welcomeMessage}`)
      }
    } catch (error) {
      console.error("Set welcome command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while setting welcome message.")
    }
  }

  async handleSetRules(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

    try {
      const rules = args.join(" ")

      if (!rules) {
        await this.bot.sendMessage(chatId, "Please provide the rules text.\n\nUsage: `/setrules <rules text>`", {
          parse_mode: "Markdown",
        })
        return
      }

      const groupData = (await db.getGroup(chatId)) || {}
      await db.saveGroup(chatId, { ...groupData, rules })

      await this.bot.sendMessage(chatId, "Group rules have been updated successfully.")
    } catch (error) {
      console.error("Set rules command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while setting rules.")
    }
  }

  async handleSetLanguage(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

    try {
      const language = args[0]
      const supportedLanguages = ["en", "es", "fr", "de", "it", "pt", "ru"]

      if (!language || !supportedLanguages.includes(language)) {
        const langText = `*Set Language*

Supported languages:
• en - English
• es - Spanish
• fr - French
• de - German
• it - Italian
• pt - Portuguese
• ru - Russian

Usage: \`/setlang <language code>\`
Example: \`/setlang en\``

        await this.bot.sendMessage(chatId, langText, { parse_mode: "Markdown" })
        return
      }

      const groupData = (await db.getGroup(chatId)) || {}
      const settings = groupData.settings || config.DEFAULT_GROUP_SETTINGS

      settings.language = language
      await db.saveGroup(chatId, { settings })

      await this.bot.sendMessage(chatId, `Language set to: ${language}`)
    } catch (error) {
      console.error("Set language command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while setting language.")
    }
  }

  async handleToggle(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

    try {
      const setting = args[0]?.toLowerCase()
      const validSettings = {
        antispam: "antiSpam",
        antiflood: "antiFlood",
        deletejoin: "deleteJoinMessages",
        mutenew: "muteNewMembers",
        links: "allowLinks",
        forwarding: "allowForwarding",
      }

      if (!setting || !validSettings[setting]) {
        const toggleText = `*Toggle Settings*

Available settings to toggle:
• antispam - Anti-spam protection
• antiflood - Anti-flood protection
• deletejoin - Delete join/leave messages
• mutenew - Mute new members temporarily
• links - Allow links in messages
• forwarding - Allow forwarded messages

Usage: \`/toggle <setting>\`
Example: \`/toggle antispam\``

        await this.bot.sendMessage(chatId, toggleText, { parse_mode: "Markdown" })
        return
      }

      const groupData = (await db.getGroup(chatId)) || {}
      const settings = groupData.settings || { ...config.DEFAULT_GROUP_SETTINGS }

      const settingKey = validSettings[setting]
      const oldValue = settings[settingKey]
      settings[settingKey] = !oldValue

      await db.saveGroup(chatId, { settings })

      const statusText = settings[settingKey] ? "enabled" : "disabled"
      await this.bot.sendMessage(chatId, `*${setting}* has been *${statusText}*.`, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Toggle command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while toggling setting.")
    }
  }
}

module.exports = SettingsCommands
