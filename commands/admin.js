const config = require("../config/config")
const db = require("../utils/database")
const Helpers = require("../utils/helpers")

class AdminCommands {
  constructor(bot) {
    this.bot = bot
    this.registerCommands()
  }

  registerCommands() {
    // Moderation commands
    this.bot.onText(/\/ban/, (msg) => this.handleBan(msg))
    this.bot.onText(/\/unban/, (msg) => this.handleUnban(msg))
    this.bot.onText(/\/kick/, (msg) => this.handleKick(msg))
    this.bot.onText(/\/mute/, (msg) => this.handleMute(msg))
    this.bot.onText(/\/unmute/, (msg) => this.handleUnmute(msg))

    // Warning system
    this.bot.onText(/\/warn/, (msg) => this.handleWarn(msg))
    this.bot.onText(/\/unwarn/, (msg) => this.handleUnwarn(msg))
    this.bot.onText(/\/warnings/, (msg) => this.handleWarnings(msg))

    // Message management
    this.bot.onText(/\/delete/, (msg) => this.handleDelete(msg))
    this.bot.onText(/\/purge/, (msg) => this.handlePurge(msg))
    this.bot.onText(/\/pin/, (msg) => this.handlePin(msg))
    this.bot.onText(/\/unpin/, (msg) => this.handleUnpin(msg))

    // Chat management
    this.bot.onText(/\/lock/, (msg) => this.handleLock(msg))
    this.bot.onText(/\/unlock/, (msg) => this.handleUnlock(msg))

    // Admin management
    this.bot.onText(/\/promote/, (msg) => this.handlePromote(msg))
    this.bot.onText(/\/demote/, (msg) => this.handleDemote(msg))
  }

  async checkPermissions(msg, requireOwner = false) {
    const chatId = msg.chat.id
    const userId = msg.from.id

    if (!Helpers.isGroupChat(msg.chat)) {
      await this.bot.sendMessage(chatId, "This command can only be used in groups.")
      return false
    }

    const isSuperAdmin = Helpers.isSuperAdmin(userId)
    if (isSuperAdmin) return true

    const isOwner = await Helpers.isOwner(this.bot, chatId, userId)
    if (requireOwner && !isOwner) {
      await this.bot.sendMessage(chatId, "Only the group owner can use this command.")
      return false
    }

    const isAdmin = await Helpers.isAdmin(this.bot, chatId, userId)
    if (!isAdmin) {
      await this.bot.sendMessage(chatId, "You need to be an admin to use this command.")
      return false
    }

    return true
  }

  async handleBan(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

    try {
      const targetUser = Helpers.extractUser(msg, args)
      if (!targetUser) {
        await this.bot.sendMessage(chatId, "Please reply to a user or provide username/ID.")
        return
      }

      const reason = args.slice(1).join(" ") || "No reason provided"
      let userId = targetUser.id

      // If we have username, try to get user info
      if (targetUser.username && !userId) {
        try {
          const chat = await this.bot.getChat(`@${targetUser.username}`)
          userId = chat.id
        } catch (error) {
          await this.bot.sendMessage(chatId, "User not found.")
          return
        }
      }

      // Check if target is admin
      if (await Helpers.isAdmin(this.bot, chatId, userId)) {
        await this.bot.sendMessage(chatId, "Cannot ban an administrator.")
        return
      }

      // Ban the user
      await this.bot.banChatMember(chatId, userId)

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const banText = `*User Banned*

*User:* ${Helpers.formatUserLink(user)}
*Admin:* ${Helpers.formatUserLink(msg.from)}
*Reason:* ${Helpers.escapeMarkdown(reason)}`

      await this.bot.sendMessage(chatId, banText, { parse_mode: "Markdown" })

      // Log the action
      console.log(`User ${userId} banned from ${chatId} by ${msg.from.id}: ${reason}`)
    } catch (error) {
      console.error("Ban command error:", error)
      await this.bot.sendMessage(chatId, "Failed to ban user. Make sure I have the necessary permissions.")
    }
  }

  async handleUnban(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

    try {
      const targetUser = Helpers.extractUser(msg, args)
      if (!targetUser) {
        await this.bot.sendMessage(chatId, "Please reply to a user or provide username/ID.")
        return
      }

      let userId = targetUser.id

      // If we have username, try to get user info
      if (targetUser.username && !userId) {
        try {
          const chat = await this.bot.getChat(`@${targetUser.username}`)
          userId = chat.id
        } catch (error) {
          await this.bot.sendMessage(chatId, "User not found.")
          return
        }
      }

      // Unban the user
      await this.bot.unbanChatMember(chatId, userId, { only_if_banned: true })

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const unbanText = `*User Unbanned*

*User:* ${Helpers.formatUserLink(user)}
*Admin:* ${Helpers.formatUserLink(msg.from)}`

      await this.bot.sendMessage(chatId, unbanText, { parse_mode: "Markdown" })

      console.log(`User ${userId} unbanned from ${chatId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Unban command error:", error)
      await this.bot.sendMessage(chatId, "Failed to unban user.")
    }
  }

  async handleKick(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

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

      if (await Helpers.isAdmin(this.bot, chatId, userId)) {
        await this.bot.sendMessage(chatId, "Cannot kick an administrator.")
        return
      }

      // Kick (ban then unban)
      await this.bot.banChatMember(chatId, userId)
      await this.bot.unbanChatMember(chatId, userId)

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const kickText = `*User Kicked*

*User:* ${Helpers.formatUserLink(user)}
*Admin:* ${Helpers.formatUserLink(msg.from)}
*Reason:* ${Helpers.escapeMarkdown(reason)}`

      await this.bot.sendMessage(chatId, kickText, { parse_mode: "Markdown" })

      console.log(`User ${userId} kicked from ${chatId} by ${msg.from.id}: ${reason}`)
    } catch (error) {
      console.error("Kick command error:", error)
      await this.bot.sendMessage(chatId, "Failed to kick user.")
    }
  }

  async handleMute(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

    try {
      const targetUser = Helpers.extractUser(msg, args)
      if (!targetUser) {
        await this.bot.sendMessage(chatId, "Please reply to a user or provide username/ID.")
        return
      }

      const timeStr = args[1]
      const duration = Helpers.parseTime(timeStr)
      const reason = args.slice(2).join(" ") || "No reason provided"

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

      if (await Helpers.isAdmin(this.bot, chatId, userId)) {
        await this.bot.sendMessage(chatId, "Cannot mute an administrator.")
        return
      }

      const until = duration > 0 ? Math.floor(Date.now() / 1000) + duration : 0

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
        until_date: until,
      })

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const durationText = duration > 0 ? Helpers.formatDuration(duration) : "permanently"

      const muteText = `*User Muted*

*User:* ${Helpers.formatUserLink(user)}
*Admin:* ${Helpers.formatUserLink(msg.from)}
*Duration:* ${durationText}
*Reason:* ${Helpers.escapeMarkdown(reason)}`

      await this.bot.sendMessage(chatId, muteText, { parse_mode: "Markdown" })

      console.log(`User ${userId} muted in ${chatId} by ${msg.from.id} for ${durationText}: ${reason}`)
    } catch (error) {
      console.error("Mute command error:", error)
      await this.bot.sendMessage(chatId, "Failed to mute user.")
    }
  }

  async handleUnmute(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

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

      await this.bot.restrictChatMember(chatId, userId, {
        permissions: {
          can_send_messages: true,
          can_send_media_messages: true,
          can_send_polls: true,
          can_send_other_messages: true,
          can_add_web_page_previews: true,
          can_change_info: false,
          can_invite_users: true,
          can_pin_messages: false,
        },
      })

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const unmuteText = `*User Unmuted*

*User:* ${Helpers.formatUserLink(user)}
*Admin:* ${Helpers.formatUserLink(msg.from)}`

      await this.bot.sendMessage(chatId, unmuteText, { parse_mode: "Markdown" })

      console.log(`User ${userId} unmuted in ${chatId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Unmute command error:", error)
      await this.bot.sendMessage(chatId, "Failed to unmute user.")
    }
  }

  async handleWarn(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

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

      if (await Helpers.isAdmin(this.bot, chatId, userId)) {
        await this.bot.sendMessage(chatId, "Cannot warn an administrator.")
        return
      }

      // Add warning
      await db.addWarning(chatId, userId, reason, msg.from.id)
      const warnings = await db.getWarnings(chatId, userId)

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const groupData = await db.getGroup(chatId)
      const maxWarnings = groupData?.settings?.maxWarnings || config.DEFAULT_GROUP_SETTINGS.maxWarnings

      let warnText = `*User Warned*

*User:* ${Helpers.formatUserLink(user)}
*Admin:* ${Helpers.formatUserLink(msg.from)}
*Reason:* ${Helpers.escapeMarkdown(reason)}
*Warnings:* ${warnings.length}/${maxWarnings}`

      // Auto-action on max warnings
      if (warnings.length >= maxWarnings) {
        await this.bot.banChatMember(chatId, userId)
        await db.clearWarnings(chatId, userId)
        warnText += `\n\n*User has been banned for reaching maximum warnings.*`
      }

      await this.bot.sendMessage(chatId, warnText, { parse_mode: "Markdown" })

      console.log(`User ${userId} warned in ${chatId} by ${msg.from.id}: ${reason}`)
    } catch (error) {
      console.error("Warn command error:", error)
      await this.bot.sendMessage(chatId, "Failed to warn user.")
    }
  }

  async handleUnwarn(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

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

      const warnings = await db.getWarnings(chatId, userId)
      if (warnings.length === 0) {
        await this.bot.sendMessage(chatId, "User has no warnings.")
        return
      }

      // Remove latest warning
      const latestWarning = warnings[warnings.length - 1]
      await db.removeWarning(chatId, userId, latestWarning.id)

      const user = targetUser.user || { id: userId, first_name: "Unknown" }
      const unwarnText = `*Warning Removed*

*User:* ${Helpers.formatUserLink(user)}
*Admin:* ${Helpers.formatUserLink(msg.from)}
*Remaining warnings:* ${warnings.length - 1}`

      await this.bot.sendMessage(chatId, unwarnText, { parse_mode: "Markdown" })

      console.log(`Warning removed for user ${userId} in ${chatId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Unwarn command error:", error)
      await this.bot.sendMessage(chatId, "Failed to remove warning.")
    }
  }

  async handleWarnings(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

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

      const warnings = await db.getWarnings(chatId, userId)
      const user = targetUser.user || { id: userId, first_name: "Unknown" }

      if (warnings.length === 0) {
        await this.bot.sendMessage(chatId, `${Helpers.formatUserLink(user)} has no warnings.`, {
          parse_mode: "Markdown",
        })
        return
      }

      let warningsText = `*Warnings for ${Helpers.formatUser(user)}:*\n\n`

      warnings.forEach((warning, index) => {
        const date = new Date(warning.timestamp).toLocaleDateString()
        warningsText += `${index + 1}. ${Helpers.escapeMarkdown(warning.reason)} (${date})\n`
      })

      await this.bot.sendMessage(chatId, warningsText, { parse_mode: "Markdown" })
    } catch (error) {
      console.error("Warnings command error:", error)
      await this.bot.sendMessage(chatId, "Failed to get warnings.")
    }
  }

  async handleDelete(msg) {
    const chatId = msg.chat.id

    if (!(await this.checkPermissions(msg))) return

    try {
      if (!msg.reply_to_message) {
        await this.bot.sendMessage(chatId, "Please reply to the message you want to delete.")
        return
      }

      await this.bot.deleteMessage(chatId, msg.reply_to_message.message_id)
      await this.bot.deleteMessage(chatId, msg.message_id)

      console.log(`Message deleted in ${chatId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Delete command error:", error)
      await this.bot.sendMessage(chatId, "Failed to delete message.")
    }
  }

  async handlePurge(msg) {
    const chatId = msg.chat.id
    const { args } = Helpers.parseCommand(msg.text)

    if (!(await this.checkPermissions(msg))) return

    try {
      const count = Number.parseInt(args[0]) || 10
      if (count < 1 || count > 100) {
        await this.bot.sendMessage(chatId, "Please provide a number between 1 and 100.")
        return
      }

      const messageId = msg.message_id
      let deleted = 0

      for (let i = 1; i <= count; i++) {
        try {
          await this.bot.deleteMessage(chatId, messageId - i)
          deleted++
        } catch (error) {
          // Message might not exist or be too old
          break
        }
      }

      const purgeMsg = await this.bot.sendMessage(chatId, `Deleted ${deleted} messages.`)

      // Delete the purge command and result after 5 seconds
      setTimeout(async () => {
        try {
          await this.bot.deleteMessage(chatId, msg.message_id)
          await this.bot.deleteMessage(chatId, purgeMsg.message_id)
        } catch (error) {
          // Ignore errors
        }
      }, 5000)

      console.log(`${deleted} messages purged in ${chatId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Purge command error:", error)
      await this.bot.sendMessage(chatId, "Failed to purge messages.")
    }
  }

  async handlePin(msg) {
    const chatId = msg.chat.id

    if (!(await this.checkPermissions(msg))) return

    try {
      if (!msg.reply_to_message) {
        await this.bot.sendMessage(chatId, "Please reply to the message you want to pin.")
        return
      }

      await this.bot.pinChatMessage(chatId, msg.reply_to_message.message_id, { disable_notification: true })
      await this.bot.sendMessage(chatId, "Message pinned successfully.")

      console.log(`Message pinned in ${chatId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Pin command error:", error)
      await this.bot.sendMessage(chatId, "Failed to pin message.")
    }
  }

  async handleUnpin(msg) {
    const chatId = msg.chat.id

    if (!(await this.checkPermissions(msg))) return

    try {
      await this.bot.unpinAllChatMessages(chatId)
      await this.bot.sendMessage(chatId, "All messages unpinned successfully.")

      console.log(`Messages unpinned in ${chatId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Unpin command error:", error)
      await this.bot.sendMessage(chatId, "Failed to unpin messages.")
    }
  }

  async handleLock(msg) {
    const chatId = msg.chat.id

    if (!(await this.checkPermissions(msg))) return

    try {
      await this.bot.setChatPermissions(chatId, {
        can_send_messages: false,
        can_send_media_messages: false,
        can_send_polls: false,
        can_send_other_messages: false,
        can_add_web_page_previews: false,
        can_change_info: false,
        can_invite_users: false,
        can_pin_messages: false,
      })

      await this.bot.sendMessage(chatId, "*Chat Locked*\n\nOnly admins can send messages now.", {
        parse_mode: "Markdown",
      })

      console.log(`Chat locked in ${chatId} by ${msg.from.id}`)
    } catch (error) {
      console.error("Lock command error:", error)
      await this.bot.sendMessage(chatId, "Failed to lock chat.")
    }
  }

  async handleUnlock(msg) {
    const chatId = msg.chat.id

    if (!(await this.checkPermissions(msg))) return

    try {
      await 
