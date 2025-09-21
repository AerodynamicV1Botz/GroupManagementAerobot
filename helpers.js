const config = require("../config/config")

class Helpers {
  // Format user mention
  static formatUser(user) {
    if (!user) return "Unknown User"

    const name = user.first_name + (user.last_name ? ` ${user.last_name}` : "")
    return user.username ? `@${user.username}` : name
  }

  // Format user with link
  static formatUserLink(user) {
    if (!user) return "Unknown User"

    const name = user.first_name + (user.last_name ? ` ${user.last_name}` : "")
    return `[${name}](tg://user?id=${user.id})`
  }

  // Check if user is admin
  static async isAdmin(bot, chatId, userId) {
    try {
      const member = await bot.getChatMember(chatId, userId)
      return ["creator", "administrator"].includes(member.status)
    } catch (error) {
      console.error("Error checking admin status:", error)
      return false
    }
  }

  // Check if user is owner
  static async isOwner(bot, chatId, userId) {
    try {
      const member = await bot.getChatMember(chatId, userId)
      return member.status === "creator"
    } catch (error) {
      console.error("Error checking owner status:", error)
      return false
    }
  }

  // Check if user is super admin
  static isSuperAdmin(userId) {
    return userId === config.SUPER_ADMIN_ID
  }

  // Parse command and arguments
  static parseCommand(text) {
    const parts = text.trim().split(/\s+/)
    const command = parts[0].toLowerCase().replace(/^\//, "")
    const args = parts.slice(1)
    return { command, args }
  }

  // Extract user from message (reply, mention, or ID)
  static extractUser(msg, args) {
    // Check if replying to a message
    if (msg.reply_to_message && msg.reply_to_message.from) {
      return {
        id: msg.reply_to_message.from.id,
        user: msg.reply_to_message.from,
      }
    }

    // Check for username mention
    if (args[0] && args[0].startsWith("@")) {
      return {
        username: args[0].substring(1),
        user: null,
      }
    }

    // Check for user ID
    if (args[0] && /^\d+$/.test(args[0])) {
      return {
        id: Number.parseInt(args[0]),
        user: null,
      }
    }

    return null
  }

  // Format time duration
  static formatDuration(seconds) {
    const units = [
      { name: "day", seconds: 86400 },
      { name: "hour", seconds: 3600 },
      { name: "minute", seconds: 60 },
      { name: "second", seconds: 1 },
    ]

    for (const unit of units) {
      const count = Math.floor(seconds / unit.seconds)
      if (count > 0) {
        return `${count} ${unit.name}${count > 1 ? "s" : ""}`
      }
    }

    return "0 seconds"
  }

  // Parse time string (e.g., "1h", "30m", "2d")
  static parseTime(timeStr) {
    if (!timeStr) return 0

    const match = timeStr.match(/^(\d+)([smhd])$/i)
    if (!match) return 0

    const value = Number.parseInt(match[1])
    const unit = match[2].toLowerCase()

    const multipliers = {
      s: 1,
      m: 60,
      h: 3600,
      d: 86400,
    }

    return value * (multipliers[unit] || 0)
  }

  // Escape markdown
  static escapeMarkdown(text) {
    return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, "\\$&")
  }

  // Truncate text
  static truncate(text, maxLength = 100) {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength - 3) + "..."
  }

  // Generate random ID
  static generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  // Validate chat type
  static isGroupChat(chat) {
    return ["group", "supergroup"].includes(chat.type)
  }

  // Rate limiting
  static rateLimiter = new Map()

  static checkRateLimit(userId, limit = 5, window = 60000) {
    const now = Date.now()
    const userKey = userId.toString()

    if (!this.rateLimiter.has(userKey)) {
      this.rateLimiter.set(userKey, [])
    }

    const requests = this.rateLimiter.get(userKey)

    // Remove old requests
    const validRequests = requests.filter((time) => now - time < window)

    if (validRequests.length >= limit) {
      return false // Rate limited
    }

    validRequests.push(now)
    this.rateLimiter.set(userKey, validRequests)

    return true // Not rate limited
  }
}

module.exports = Helpers
