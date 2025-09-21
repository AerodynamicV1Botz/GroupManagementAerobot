const config = require("../config/config")
const db = require("../utils/database")
const Helpers = require("../utils/helpers")
const fs = require("fs").promises
const path = require("path")

class SuperAdminCommands {
  constructor(bot) {
    this.bot = bot
    this.globalBans = new Set()
    this.registerCommands()
    this.loadGlobalBans()
  }

  registerCommands() {
    // Super admin only commands
    this.bot.onText(/\/broadcast/, (msg) => this.handleBroadcast(msg))
    this.bot.onText(/\/globalban/, (msg) => this.handleGlobalBan(msg))
    this.bot.onText(/\/globalunban/, (msg) => this.handleGlobalUnban(msg))
    this.bot.onText(/\/backup/, (msg) => this.handleBackup(msg))
    this.bot.onText(/\/restore/, (msg) => this.handleRestore(msg))
    this.bot.onText(/\/stats/, (msg) => this.handleGlobalStats(msg))
    this.bot.onText(/\/groups/, (msg) => this.handleListGroups(msg))
    this.bot.onText(/\/users/, (msg) => this.handleListUsers(msg))
  }

  checkSuperAdmin(msg) {
    if (!Helpers.isSuperAdmin(msg.from.id)) {
      this.bot.sendMessage(msg.chat.id, "This command is only available to super administrators.")
      return false
    }
    return true
  }

  async loadGlobalBans() {
    try {
      const banFile = path.join(__dirname, "../data/global_bans.json")
      const data = await fs.readFile(banFile, "utf8")
      const bans = JSON.parse(data)
      this.globalBans = new Set(bans)
    } catch (error) {
      // File doesn't exist or is empty, start with empty set
      this.globalBans = new Set()
    }
  }

  async saveGlobalBans() {
    try {
      const banFile = path.join(__dirname, "../data/global_bans.json")
      const bans = Array.from(this.globalBans)
      await fs.writeFile(banFile, JSON.stringify(bans, null, 2))
    } catch (error) {
      console.error("Error saving global bans:", error)
    }
  }

  async handleBroadcast(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!this.checkSuperAdmin(msg)) return

    try {
      const message = args.join(" ")
      if (!message) {
        await this.bot.sendMessage(chatId, "Please provide a message to broadcast.\n\nUsage: `/broadcast <message>`", {
          parse_mode: "Markdown",
        })
        return
      }

      // Get all groups
      const groupsData = await db.readFile(db.groupsFile)
      const groups = Object.keys(groupsData)

      if (groups.length === 0) {
        await this.bot.sendMessage(chatId, "No groups found to broadcast to.")
        return
      }

      let successCount = 0
      let failCount = 0

      const broadcastText = `*📢 Broadcast Message*\n\n${message}\n\n_This message was sent to all groups by the bot administrator._`

      for (const groupId of groups) {
        try {
          await this.bot.sendMessage(groupId, broadcastText, { parse_mode: "Markdown" })
          successCount++

          // Add delay to avoid rate limiting
          await new Promise((resolve) => setTimeout(resolve, 100))
        } catch (error) {
          failCount++
          console.error(`Failed to broadcast to group ${groupId}:`, error.message)
        }
      }

      const resultText = `*Broadcast Complete*\n\n✅ Sent to: ${successCount} groups\n❌ Failed: ${failCount} groups`
      await this.bot.sendMessage(chatId, resultText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Broadcast command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while broadcasting.")
    }
  }

  async handleGlobalBan(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!this.checkSuperAdmin(msg)) return

    try {
      const targetUser = Helpers.extractUser(msg, args)
      if (!targetUser) {
        await this.bot.sendMessage(chatId, "Please reply to a user or provide username/ID.")
        return
      }

      const reason = args.slice(1).join(" ") || "No reason provided"
      let userId = targetUser.id

      if (targetUser.username && !userId) {
        try {
          const chat = await this.bot.getChat(`@${targetUser.username}`)
          userId = chat.id
        } catch (error) {
          await this.bot.sendMessage(chatId, "User not found.")
          return
        }
      }

      // Add to global ban list
      this.globalBans.add(userId)
      await this.saveGlobalBans()

      // Ban from all groups
      const groupsData = await db.readFile(db.groupsFile)
      const groups = Object.keys(groupsData)

      let bannedFromGroups = 0
      for (const groupId of groups) {
        try {
          await this.bot.banChatMember(groupId, userId)
          bannedFromGroups++
        } catch (error) {
          // User might not be in the group or bot lacks permissions
        }
      }

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const banText = `*Global Ban Applied*

*User:* ${Helpers.formatUserLink(user)}
*Reason:* ${Helpers.escapeMarkdown(reason)}
*Banned from:* ${bannedFromGroups} groups`

      await this.bot.sendMessage(chatId, banText, { parse_mode: "Markdown" })

      console.log(`Global ban applied to user ${userId} by ${msg.from.id}: ${reason}`)
    } catch (error) {
      console.error("Global ban command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while applying global ban.")
    }
  }

  async handleGlobalUnban(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!this.checkSuperAdmin(msg)) return

    try {
      const targetUser = Helpers.extractUser(msg, args)
      if (!targetUser) {
        await this.bot.sendMessage(chatId, "Please reply to a user or provide username/ID.")
        return
      }

      let userId = targetUser.id

      if (targetUser.username && !userId) {
        try {
          const chat = await this.bot.getChat(`@${targetUser.username}`)
          userId = chat.id
        } catch (error) {
          await this.bot.sendMessage(chatId, "User not found.")
          return
        }
      }

      if (!this.globalBans.has(userId)) {
        await this.bot.sendMessage(chatId, "User is not globally banned.")
        return
      }

      // Remove from global ban list
      this.globalBans.delete(userId)
      await this.saveGlobalBans()

      // Unban from all groups
      const groupsData = await db.readFile(db.groupsFile)
      const groups = Object.keys(groupsData)

      let unbannedFromGroups = 0
      for (const groupId of groups) {
        try {
          await this.bot.unbanChatMember(groupId, userId, { only_if_banned: true })
          unbannedFromGroups++
        } catch (error) {
          // User might not be banned or bot lacks permissions
        }
      }

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const unbanText = `*Global Ban Removed*

*User:* ${Helpers.formatUserLink(user)}
*Unbanned from:* ${unbannedFromGroups} groups`

      await this.bot.sendMessage(chatId, unbanText, { parse_mode: "Markdown" })

      console.log(`Global ban removed for user ${userId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Global unban command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while removing global ban.")
    }
  }

  async handleBackup(msg) {
    const chatId = msg.chat.id

    if (!this.checkSuperAdmin(msg)) return

    try {
      const backupData = {
        timestamp: Date.now(),
        groups: await db.readFile(db.groupsFile),
        users: await db.readFile(db.usersFile),
        warnings: await db.readFile(db.warningsFile),
        globalBans: Array.from(this.globalBans),
      }

      const backupJson = JSON.stringify(backupData, null, 2)
      const backupFile = `backup_${Date.now()}.json`

      // Send as document
      await this.bot.sendDocument(
        chatId,
        Buffer.from(backupJson),
        {
          filename: backupFile,
          caption: `*Bot Data Backup*\n\nCreated: ${new Date().toLocaleString()}\nSize: ${(backupJson.length / 1024).toFixed(2)} KB`,
        },
        { parse_mode: "Markdown" },
      )

      console.log(`Backup created by ${msg.from.id}`)
    } catch (error) {
      console.error("Backup command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while creating backup.")
    }
  }

  async handleRestore(msg) {
    const chatId = msg.chat.id

    if (!this.checkSuperAdmin(msg)) return

    try {
      if (!msg.reply_to_message || !msg.reply_to_message.document) {
        await this.bot.sendMessage(chatId, "Please reply to a backup file to restore.")
        return
      }

      const document = msg.reply_to_message.document
      if (!document.file_name.endsWith(".json")) {
        await this.bot.sendMessage(chatId, "Please provide a valid JSON backup file.")
        return
      }

      // Download and parse backup file
      const fileLink = await this.bot.getFileLink(document.file_id)
      const response = await fetch(fileLink)
      const backupData = await response.json()

      // Validate backup structure
      if (!backupData.groups || !backupData.users || !backupData.warnings) {
        await this.bot.sendMessage(chatId, "Invalid backup file format.")
        return
      }

      // Restore data
      await db.writeFile(db.groupsFile, backupData.groups)
      await db.writeFile(db.usersFile, backupData.users)
      await db.writeFile(db.warningsFile, backupData.warnings)

      if (backupData.globalBans) {
        this.globalBans = new Set(backupData.globalBans)
        await this.saveGlobalBans()
      }

      const restoreText = `*Restore Complete*

*Restored:*
• Groups: ${Object.keys(backupData.groups).length}
• Users: ${Object.keys(backupData.users).length}
• Warnings: ${Object.keys(backupData.warnings).length}
• Global bans: ${backupData.globalBans?.length || 0}

*Backup date:* ${new Date(backupData.timestamp).toLocaleString()}`

      await this.bot.sendMessage(chatId, restoreText, { parse_mode: "Markdown" })

      console.log(
        `Data restored by ${msg.from.id} from backup dated ${new Date(backupData.timestamp).toLocaleString()}`,
      )
    } catch (error) {
      console.error("Restore command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while restoring backup.")
    }
  }

  async handleGlobalStats(msg) {
    const chatId = msg.chat.id

    if (!this.checkSuperAdmin(msg)) return

    try {
      const groupsData = await db.readFile(db.groupsFile)
      const usersData = await db.readFile(db.usersFile)
      const warningsData = await db.readFile(db.warningsFile)

      const totalGroups = Object.keys(groupsData).length
      const totalUsers = Object.keys(usersData).length
      const totalWarnings = Object.keys(warningsData).reduce((sum, key) => sum + warningsData[key].length, 0)
      const globalBansCount = this.globalBans.size

      // Calculate active groups (groups with recent activity)
      const now = Date.now()
      const activeGroups = Object.values(groupsData).filter(
        (group) => group.updatedAt && now - group.updatedAt < 7 * 24 * 60 * 60 * 1000, // 7 days
      ).length

      const statsText = `*🤖 Bot Global Statistics*

*Groups:*
• Total groups: ${totalGroups}
• Active groups (7 days): ${activeGroups}

*Users:*
• Total users: ${totalUsers}
• Global bans: ${globalBansCount}

*Moderation:*
• Total warnings: ${totalWarnings}
• Average warnings per user: ${totalUsers > 0 ? (totalWarnings / totalUsers).toFixed(2) : 0}

*System:*
• Uptime: ${this.getUptime()}
• Memory usage: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`

      await this.bot.sendMessage(chatId, statsText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Global stats command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while getting statistics.")
    }
  }

  async handleListGroups(msg) {
    const chatId = msg.chat.id

    if (!this.checkSuperAdmin(msg)) return

    try {
      const groupsData = await db.readFile(db.groupsFile)
      const groups = Object.values(groupsData)

      if (groups.length === 0) {
        await this.bot.sendMessage(chatId, "No groups found.")
        return
      }

      let groupsList = "*📋 Bot Groups:*\n\n"

      groups.slice(0, 20).forEach((group, index) => {
        const title = Helpers.escapeMarkdown(group.title || "Unknown Group")
        const memberCount = group.memberCount || "Unknown"
        const joinDate = group.joinedAt ? new Date(group.joinedAt).toLocaleDateString() : "Unknown"

        groupsList += `${index + 1}. *${title}*\n`
        groupsList += `   ID: \`${group.id}\`\n`
        groupsList += `   Members: ${memberCount}\n`
        groupsList += `   Joined: ${joinDate}\n\n`
      })

      if (groups.length > 20) {
        groupsList += `_... and ${groups.length - 20} more groups_`
      }

      await this.bot.sendMessage(chatId, groupsList, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("List groups command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while listing groups.")
    }
  }

  async handleListUsers(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!this.checkSuperAdmin(msg)) return

    try {
      const usersData = await db.readFile(db.usersFile)
      const users = Object.values(usersData)

      if (users.length === 0) {
        await this.bot.sendMessage(chatId, "No users found.")
        return
      }

      const page = Number.parseInt(args[0]) || 1
      const perPage = 10
      const startIndex = (page - 1) * perPage
      const endIndex = startIndex + perPage
      const pageUsers = users.slice(startIndex, endIndex)

      let usersList = `*👥 Bot Users (Page ${page}/${Math.ceil(users.length / perPage)}):*\n\n`

      pageUsers.forEach((user, index) => {
        const name = Helpers.escapeMarkdown(user.first_name + (user.last_name ? ` ${user.last_name}` : ""))
        const username = user.username ? `@${user.username}` : "No username"
        const joinDate = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : "Unknown"
        const isBanned = this.globalBans.has(user.id) ? "🚫" : ""

        usersList += `${startIndex + index + 1}. *${name}* ${isBanned}\n`
        usersList += `   ${username}\n`
        usersList += `   ID: \`${user.id}\`\n`
        usersList += `   First seen: ${joinDate}\n\n`
      })

      if (users.length > perPage) {
        usersList += `_Use /users <page> to see more pages_`
      }

      await this.bot.sendMessage(chatId, usersList, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("List users command error:", error)
      await this.bot.sendMessage(chatId, "An error occurred while listing users.")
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

  // Check if user is globally banned
  isGloballyBanned(userId) {
    return this.globalBans.has(userId)
  }
}

module.exports = SuperAdminCommands
