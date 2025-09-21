require("dotenv").config()

module.exports = {
  // Bot Configuration
  BOT_TOKEN: process.env.BOT_TOKEN,
  BOT_USERNAME: process.env.BOT_USERNAME,

  // Admin Configuration
  SUPER_ADMIN_ID: Number.parseInt(process.env.SUPER_ADMIN_ID) || null,

  // Server Configuration
  PORT: process.env.PORT || 3000,
  WEBHOOK_URL: process.env.WEBHOOK_URL,

  // Bot Settings
  MAX_MESSAGE_LENGTH: 4096,
  RATE_LIMIT_WINDOW: 60000, // 1 minute
  RATE_LIMIT_MAX_REQUESTS: 20,

  // Group Settings Defaults
  DEFAULT_GROUP_SETTINGS: {
    welcomeMessage: "Welcome to the group! Please read the rules.",
    antiSpam: true,
    antiFlood: true,
    deleteJoinMessages: false,
    muteNewMembers: false,
    allowLinks: true,
    allowForwarding: true,
    maxWarnings: 3,
  },

  // Command Permissions
  ADMIN_COMMANDS: [
    "ban",
    "unban",
    "kick",
    "mute",
    "unmute",
    "warn",
    "unwarn",
    "pin",
    "unpin",
    "delete",
    "purge",
    "lock",
    "unlock",
    "promote",
    "demote",
    "settings",
    "rules",
    "setrules",
  ],

  OWNER_COMMANDS: ["setadmin", "removeadmin", "transfer", "backup", "restore"],
}
