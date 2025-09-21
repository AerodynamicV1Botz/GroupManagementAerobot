const TelegramBot = require("node-telegram-bot-api")
const config = require("./config/config")
const db = require("./utils/database")
const Helpers = require("./utils/helpers")

// Import command handlers
const BasicCommands = require("./commands/basic")
const AdminCommands = require("./commands/admin")
const SettingsCommands = require("./commands/settings")
const SuperAdminCommands = require("./commands/superAdmin")
const UserCommands = require("./commands/user")

// Import middleware
const AntiSpam = require("./middleware/antiSpam")
const WelcomeSystem = require("./middleware/welcome")

class GroupManagementBot {
  constructor() {
    this.bot = null
    this.commands = {}
    this.middleware = {}
    this.isShuttingDown = false

    this.init()
  }

  async init() {
    try {
      // Validate configuration
      if (!config.BOT_TOKEN) {
        console.error("❌ BOT_TOKEN is required in environment variables")
        process.exit(1)
      }

      // Initialize bot
      this.bot = new TelegramBot(config.BOT_TOKEN, {
        polling: {
          interval: 1000,
          autoStart: true,
          params: {
            timeout: 10,
          },
        },
      })

      console.log("🤖 Bot initialized successfully")

      // Initialize database
      await db.init()
      console.log("💾 Database initialized")

      // Initialize command handlers
      this.initializeCommands()
      console.log("⚡ Commands initialized")

      // Initialize middleware
      this.initializeMiddleware()
      console.log("🛡️ Middleware initialized")

      // Set up error handlers
      this.setupErrorHandlers()

      // Set up graceful shutdown
      this.setupGracefulShutdown()

      // Get bot info
      const botInfo = await this.bot.getMe()
      console.log(`✅ Bot started successfully: @${botInfo.username}`)
      console.log(`📊 Super Admin ID: ${config.SUPER_ADMIN_ID || "Not set"}`)

      // Send startup notification to super admin
      if (config.SUPER_ADMIN_ID) {
        try {
          await this.bot.sendMessage(
            config.SUPER_ADMIN_ID,
            `🚀 *Bot Started Successfully*\n\nBot: @${botInfo.username}\nTime: ${new Date().toLocaleString()}\nVersion: 1.0.0`,
            { parse_mode: "Markdown" },
          )
        } catch (error) {
          console.log("Could not send startup notification to super admin")
        }
      }
    } catch (error) {
      console.error("❌ Failed to initialize bot:", error)
      process.exit(1)
    }
  }

  initializeCommands() {
    this.commands.basic = new BasicCommands(this.bot)
    this.commands.admin = new AdminCommands(this.bot)
    this.commands.settings = new SettingsCommands(this.bot)
    this.commands.superAdmin = new SuperAdminCommands(this.bot)
    this.commands.user = new UserCommands(this.bot)
  }

  initializeMiddleware() {
    this.middleware.antiSpam = new AntiSpam(this.bot)
    this.middleware.welcome = new WelcomeSystem(this.bot)

    // Global message handler for logging and rate limiting
    this.bot.on("message", (msg) => this.handleGlobalMessage(msg))

    // Handle callback queries (inline keyboard buttons)
    this.bot.on("callback_query", (query) => this.handleCallbackQuery(query))

    // Handle inline queries
    this.bot.on("inline_query", (query) => this.handleInlineQuery(query))
  }

  async handleGlobalMessage(msg) {
    try {
      // Skip if shutting down
      if (this.isShuttingDown) return

      const chatId = msg.chat.id
      const userId = msg.from.id

      // Rate limiting
      if (!Helpers.checkRateLimit(userId, 20, 60000)) {
        console.log(`Rate limit exceeded for user ${userId}`)
        return
      }

      // Check global ban
      if (this.commands.superAdmin && this.commands.superAdmin.isGloballyBanned(userId)) {
        if (Helpers.isGroupChat(msg.chat)) {
          try {
            await this.bot.banChatMember(chatId, userId)
            await this.bot.deleteMessage(chatId, msg.message_id)
          } catch (error) {
            // Ignore errors
          }
        }
        return
      }

      // Update group data if it's a group message
      if (Helpers.isGroupChat(msg.chat)) {
        await this.updateGroupData(msg.chat)
      }

      // Log message (for debugging, remove in production)
      if (msg.text && msg.text.startsWith("/")) {
        console.log(`Command: ${msg.text} from ${userId} in ${chatId}`)
      }
    } catch (error) {
      console.error("Global message handler error:", error)
    }
  }

  async updateGroupData(chat) {
    try {
      const groupData = (await db.getGroup(chat.id)) || {}

      // Update basic group info
      const updatedData = {
        ...groupData,
        id: chat.id,
        title: chat.title,
        type: chat.type,
        username: chat.username,
        updatedAt: Date.now(),
      }

      // Set joinedAt if not exists
      if (!groupData.joinedAt) {
        updatedData.joinedAt = Date.now()
      }

      // Initialize settings if not exists
      if (!groupData.settings) {
        updatedData.settings = { ...config.DEFAULT_GROUP_SETTINGS }
      }

      await db.saveGroup(chat.id, updatedData)
    } catch (error) {
      console.error("Update group data error:", error)
    }
  }

  async handleCallbackQuery(query) {
    try {
      const chatId = query.message.chat.id
      const userId = query.from.id
      const data = query.data

      // Answer the callback query
      await this.bot.answerCallbackQuery(query.id)

      // Handle different callback types
      if (data.startsWith("confirm_")) {
        await this.handleConfirmation(query, data)
      } else if (data.startsWith("settings_")) {
        await this.handleSettingsCallback(query, data)
      }
    } catch (error) {
      console.error("Callback query handler error:", error)
    }
  }

  async handleConfirmation(query, data) {
    // Handle confirmation dialogs for dangerous actions
    const action = data.replace("confirm_", "")
    const chatId = query.message.chat.id
    const userId = query.from.id

    // Verify user permissions
    const isAdmin = await Helpers.isAdmin(this.bot, chatId, userId)
    if (!isAdmin && !Helpers.isSuperAdmin(userId)) {
      return
    }

    // Process confirmation
    switch (action) {
      case "purge_all":
        await this.bot.editMessageText("Purging messages...", {
          chat_id: chatId,
          message_id: query.message.message_id,
        })
        // Implement purge logic here
        break

      case "reset_settings":
        const groupData = (await db.getGroup(chatId)) || {}
        groupData.settings = { ...config.DEFAULT_GROUP_SETTINGS }
        await db.saveGroup(chatId, groupData)

        await this.bot.editMessageText("✅ Settings reset to defaults", {
          chat_id: chatId,
          message_id: query.message.message_id,
        })
        break
    }
  }

  async handleSettingsCallback(query, data) {
    // Handle settings menu callbacks
    const setting = data.replace("settings_", "")
    const chatId = query.message.chat.id
    const userId = query.from.id

    // Verify permissions
    const isAdmin = await Helpers.isAdmin(this.bot, chatId, userId)
    if (!isAdmin && !Helpers.isSuperAdmin(userId)) {
      return
    }

    // Toggle setting
    const groupData = (await db.getGroup(chatId)) || {}
    const settings = groupData.settings || { ...config.DEFAULT_GROUP_SETTINGS }

    if (settings.hasOwnProperty(setting)) {
      settings[setting] = !settings[setting]
      await db.saveGroup(chatId, { settings })

      const status = settings[setting] ? "enabled" : "disabled"
      await this.bot.answerCallbackQuery(query.id, `${setting} ${status}`)

      // Update the message with new settings
      // Implementation depends on your settings menu format
    }
  }

  async handleInlineQuery(query) {
    try {
      const queryText = query.query.toLowerCase()
      const results = []

      // Provide inline query results for quick commands
      if (queryText.includes("help")) {
        results.push({
          type: "article",
          id: "1",
          title: "Bot Help",
          description: "Show bot help message",
          input_message_content: {
            message_text: "/help",
          },
        })
      }

      if (queryText.includes("rules")) {
        results.push({
          type: "article",
          id: "2",
          title: "Group Rules",
          description: "Show group rules",
          input_message_content: {
            message_text: "/rules",
          },
        })
      }

      await this.bot.answerInlineQuery(query.id, results, {
        cache_time: 300,
        is_personal: true,
      })
    } catch (error) {
      console.error("Inline query handler error:", error)
    }
  }

  setupErrorHandlers() {
    // Bot polling errors
    this.bot.on("polling_error", (error) => {
      console.error("Polling error:", error.message)

      // Restart polling if it stops
      if (error.code === "EFATAL") {
        console.log("Restarting polling...")
        setTimeout(() => {
          this.bot.startPolling()
        }, 5000)
      }
    })

    // Webhook errors
    this.bot.on("webhook_error", (error) => {
      console.error("Webhook error:", error)
    })

    // General error handler
    this.bot.on("error", (error) => {
      console.error("Bot error:", error)
    })

    // Process error handlers
    process.on("uncaughtException", (error) => {
      console.error("Uncaught Exception:", error)
      this.gracefulShutdown()
    })

    process.on("unhandledRejection", (reason, promise) => {
      console.error("Unhandled Rejection at:", promise, "reason:", reason)
    })
  }

  setupGracefulShutdown() {
    const signals = ["SIGTERM", "SIGINT", "SIGUSR2"]

    signals.forEach((signal) => {
      process.on(signal, () => {
        console.log(`Received ${signal}, shutting down gracefully...`)
        this.gracefulShutdown()
      })
    })
  }

  async gracefulShutdown() {
    if (this.isShuttingDown) return

    this.isShuttingDown = true
    console.log("🛑 Shutting down bot...")

    try {
      // Stop polling
      if (this.bot) {
        await this.bot.stopPolling()
        console.log("✅ Polling stopped")
      }

      // Send shutdown notification to super admin
      if (config.SUPER_ADMIN_ID && this.bot) {
        try {
          await this.bot.sendMessage(
            config.SUPER_ADMIN_ID,
            `🛑 *Bot Shutting Down*\n\nTime: ${new Date().toLocaleString()}\nReason: Graceful shutdown`,
            { parse_mode: "Markdown" },
          )
        } catch (error) {
          // Ignore errors during shutdown
        }
      }

      console.log("✅ Bot shutdown complete")
      process.exit(0)
    } catch (error) {
      console.error("Error during shutdown:", error)
      process.exit(1)
    }
  }
}

// Start the bot
if (require.main === module) {
  new GroupManagementBot()
}

module.exports = GroupManagementBot
