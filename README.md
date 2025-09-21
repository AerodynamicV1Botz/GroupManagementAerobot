# Telegram Group Management Bot

A comprehensive Telegram bot for managing groups with advanced moderation features, anti-spam protection, and user management capabilities.

## Features

### 🛡️ Moderation
- **Ban/Unban/Kick** users with reasons
- **Mute/Unmute** users with time limits
- **Warning system** with auto-ban on max warnings
- **Message deletion** and bulk purge
- **Pin/Unpin** messages
- **Lock/Unlock** chat for all users

### 🚫 Anti-Spam Protection
- **Flood protection** - Prevents message spamming
- **Link filtering** - Block unauthorized links
- **Duplicate message detection**
- **Spam word filtering**
- **Forwarded message control**
- **Auto-moderation** with configurable actions

### 👋 Welcome System
- **Custom welcome messages** with placeholders
- **Auto-mute new members** for security
- **Spam bot detection** and auto-ban
- **Join/leave message management**

### ⚙️ Group Settings
- **Configurable moderation settings**
- **Toggle features** on/off per group
- **Custom rules** and welcome messages
- **Language support** (multiple languages)
- **Persistent settings** storage

### 👥 User Management
- **User profiles** with statistics
- **Warning tracking** per user
- **Admin management** (promote/demote)
- **Report system** for users
- **Global ban system** (super admin)

### 📊 Super Admin Features
- **Global statistics** across all groups
- **Broadcast messages** to all groups
- **Global ban/unban** users
- **Data backup/restore**
- **Group and user management**

## Installation

### Prerequisites
- Node.js 16.0.0 or higher
- A Telegram Bot Token (from @BotFather)
- Your Telegram User ID (for super admin access)

### Quick Setup

1. **Clone or download** the bot files
2. **Install dependencies**:
   \`\`\`bash
   npm install
   \`\`\`

3. **Run setup script**:
   \`\`\`bash
   npm run setup
   \`\`\`

4. **Configure environment**:
   Edit `.env` file with your details:
   \`\`\`env
   BOT_TOKEN=your_bot_token_here
   BOT_USERNAME=your_bot_username_here
   SUPER_ADMIN_ID=your_telegram_user_id_here
   \`\`\`

5. **Start the bot**:
   \`\`\`bash
   npm start
   \`\`\`

### Manual Setup

1. **Install dependencies**:
   \`\`\`bash
   npm install
   \`\`\`

2. **Create data directories**:
   \`\`\`bash
   mkdir data logs
   \`\`\`

3. **Copy environment file**:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

4. **Edit .env file** with your bot token and admin ID

5. **Start the bot**:
   \`\`\`bash
   node index.js
   \`\`\`

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `BOT_TOKEN` | Your bot token from @BotFather | Yes |
| `BOT_USERNAME` | Your bot's username | No |
| `SUPER_ADMIN_ID` | Your Telegram user ID | Yes |
| `PORT` | Port for webhook (production) | No |
| `WEBHOOK_URL` | Webhook URL (production) | No |

### Getting Your User ID

1. Start a chat with @userinfobot
2. Send any message
3. Copy your user ID from the response

### Getting Bot Token

1. Start a chat with @BotFather
2. Send `/newbot`
3. Follow the instructions
4. Copy the bot token

## Usage

### Basic Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/start` | Start the bot | `/start` |
| `/help` | Show help message | `/help` |
| `/info` | Show group/user info | `/info` |
| `/rules` | Show group rules | `/rules` |
| `/id` | Get user/chat ID | `/id` |
| `/stats` | Show group statistics | `/stats` |

### Admin Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/ban` | Ban a user | `/ban @user reason` |
| `/unban` | Unban a user | `/unban @user` |
| `/kick` | Kick a user | `/kick @user reason` |
| `/mute` | Mute a user | `/mute @user 1h reason` |
| `/unmute` | Unmute a user | `/unmute @user` |
| `/warn` | Warn a user | `/warn @user reason` |
| `/unwarn` | Remove warning | `/unwarn @user` |
| `/warnings` | Show user warnings | `/warnings @user` |
| `/delete` | Delete replied message | `/delete` (reply to message) |
| `/purge` | Delete multiple messages | `/purge 10` |
| `/pin` | Pin replied message | `/pin` (reply to message) |
| `/unpin` | Unpin all messages | `/unpin` |
| `/lock` | Lock chat | `/lock` |
| `/unlock` | Unlock chat | `/unlock` |
| `/promote` | Promote to admin | `/promote @user` |
| `/demote` | Demote admin | `/demote @user` |

### Settings Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/settings` | Show group settings | `/settings` |
| `/setwelcome` | Set welcome message | `/setwelcome Welcome {mention}!` |
| `/setrules` | Set group rules | `/setrules No spam, be respectful` |
| `/toggle` | Toggle setting | `/toggle antispam` |

### User Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/profile` | Show user profile | `/profile` or `/profile @user` |
| `/mywarnings` | Show your warnings | `/mywarnings` |
| `/admins` | List group admins | `/admins` |
| `/report` | Report a message | `/report reason` (reply to message) |
| `/ping` | Check bot response | `/ping` |
| `/time` | Show current time | `/time` |
| `/version` | Show bot version | `/version` |

### Super Admin Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/broadcast` | Send message to all groups | `/broadcast Important announcement` |
| `/globalban` | Ban user from all groups | `/globalban @user reason` |
| `/globalunban` | Remove global ban | `/globalunban @user` |
| `/backup` | Backup bot data | `/backup` |
| `/restore` | Restore from backup | `/restore` (reply to backup file) |
| `/groups` | List all groups | `/groups` |
| `/users` | List all users | `/users [page]` |

## Time Formats

When using time-based commands (like mute), use these formats:
- `1s` - 1 second
- `5m` - 5 minutes  
- `2h` - 2 hours
- `3d` - 3 days

Examples:
- `/mute @user 30m spamming` - Mute for 30 minutes
- `/mute @user 1h flooding` - Mute for 1 hour
- `/mute @user 1d serious violation` - Mute for 1 day

## Welcome Message Placeholders

Use these placeholders in welcome messages:
- `{name}` - User's first name
- `{username}` - User's username (or first name if no username)
- `{mention}` - Clickable mention of the user

Example:
\`\`\`
/setwelcome Welcome {mention}! Please read the /rules and enjoy your stay in our group.
\`\`\`

## Settings

### Available Toggles

| Setting | Description | Default |
|---------|-------------|---------|
| `antispam` | Anti-spam protection | Enabled |
| `antiflood` | Anti-flood protection | Enabled |
| `deletejoin` | Delete join/leave messages | Disabled |
| `mutenew` | Mute new members temporarily | Disabled |
| `links` | Allow links in messages | Enabled |
| `forwarding` | Allow forwarded messages | Enabled |

### Default Settings

- **Max warnings**: 3 (auto-ban after 3 warnings)
- **Welcome message**: "Welcome to the group! Please read the rules."
- **Anti-spam**: Enabled
- **Anti-flood**: Enabled
- **Link filtering**: Disabled by default
- **New member muting**: Disabled by default

## Production Deployment

### Using PM2

1. **Install PM2**:
   \`\`\`bash
   npm install -g pm2
   \`\`\`

2. **Start with PM2**:
   \`\`\`bash
   pm2 start index.js --name "telegram-bot"
   \`\`\`

3. **Save PM2 configuration**:
   \`\`\`bash
   pm2 save
   pm2 startup
   \`\`\`

### Using Docker

1. **Create Dockerfile**:
   \`\`\`dockerfile
   FROM node:16-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install --production
   COPY . .
   CMD ["node", "index.js"]
   \`\`\`

2. **Build and run**:
   \`\`\`bash
   docker build -t telegram-bot .
   docker run -d --name telegram-bot --env-file .env telegram-bot
   \`\`\`

### Environment Setup

For production, consider:
- Using webhook instead of polling
- Setting up proper logging
- Using a database instead of JSON files
- Implementing rate limiting
- Setting up monitoring

## Troubleshooting

### Common Issues

1. **Bot not responding**:
   - Check if bot token is correct
   - Ensure bot is added to the group
   - Verify bot has admin permissions

2. **Commands not working**:
   - Make sure you're an admin (for admin commands)
   - Check if the command syntax is correct
   - Verify bot has necessary permissions

3. **Anti-spam not working**:
   - Ensure anti-spam is enabled: `/toggle antispam`
   - Check if bot has delete message permissions
   - Verify bot is admin in the group

4. **Welcome messages not showing**:
   - Set a welcome message: `/setwelcome Welcome!`
   - Check if bot has send message permissions
   - Ensure welcome system is not disabled

### Logs

Check logs for errors:
\`\`\`bash
# If using PM2
pm2 logs telegram-bot

# If running directly
node index.js
\`\`\`

### Permissions Required

The bot needs these admin permissions:
- Delete messages
- Ban users
- Restrict members
- Pin messages
- Add new admins (for promote/demote)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you need help:
1. Check this README first
2. Look at the troubleshooting section
3. Check the bot logs for errors
4. Create an issue on GitHub

## Changelog

### Version 1.0.0
- Initial release
- Basic moderation commands
- Anti-spam protection
- Welcome system
- User management
- Group settings
- Super admin features
- Comprehensive documentation

---

**Made with ❤️ for the Telegram community**
