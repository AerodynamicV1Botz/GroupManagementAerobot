# Bot Business App Setup Guide for Group Management Bot

## Step 1: Basic Commands Setup

### /start Command
- **Command**: `/start`
- **Answer**: 
\`\`\`
🤖 Welcome to Group Management Bot!

I can help you manage your group with these features:
• User moderation (kick, ban, mute)
• Anti-spam protection
• Welcome messages
• Group settings
• Admin tools

Type /help to see all commands!
\`\`\`
- **Aliases**: `start,begin`
- **Help**: `Start the bot and see welcome message`
- **Allowed only for group**: ✅ Clients

### /help Command
- **Command**: `/help`
- **Answer**:
\`\`\`
📋 **Group Management Commands**

**👥 User Management:**
/kick @username - Kick user from group
/ban @username - Ban user permanently  
/unban @username - Unban user
/mute @username - Mute user for 1 hour
/unmute @username - Unmute user
/warn @username - Warn user (3 warnings = ban)

**🛡️ Admin Tools:**
/pin - Pin replied message
/unpin - Unpin message
/del - Delete replied message
/purge 10 - Delete last 10 messages
/lock - Lock group (only admins can send)
/unlock - Unlock group

**⚙️ Settings:**
/settings - Group settings menu
/setwelcome - Set welcome message
/antispam on/off - Toggle anti-spam
/reports on/off - Toggle user reports

**📊 Info:**
/info @username - Get user info
/rules - Show group rules
/admins - List group admins
/stats - Group statistics

Need help? Contact @YourUsername
\`\`\`
- **Aliases**: `help,commands`
- **Help**: `Show all available commands`

### /kick Command
- **Command**: `/kick`
- **Answer**: 
\`\`\`
⚠️ **Admin Only Command**

Usage: Reply to a message and type /kick
Or: /kick @username

This will remove the user from the group.
Only admins can use this command.
\`\`\`
- **Aliases**: `kick,remove`
- **Help**: `Kick user from group (Admin only)`
- **Allowed only for group**: ✅ Clients

### /ban Command  
- **Command**: `/ban`
- **Answer**:
\`\`\`
🚫 **Admin Only Command**

Usage: Reply to a message and type /ban
Or: /ban @username [reason]

This will permanently ban the user from the group.
Only admins can use this command.

Example: /ban @spammer Posting spam content
\`\`\`
- **Aliases**: `ban,block`
- **Help**: `Ban user permanently (Admin only)`
- **Allowed only for group**: ✅ Clients

### /mute Command
- **Command**: `/mute`
- **Answer**:
\`\`\`
🔇 **Admin Only Command**

Usage: Reply to a message and type /mute
Or: /mute @username [time]

Default mute time: 1 hour
Time examples: 30m, 2h, 1d

Only admins can use this command.
\`\`\`
- **Aliases**: `mute,silence`
- **Help**: `Mute user temporarily (Admin only)`
- **Allowed only for group**: ✅ Clients

### /warn Command
- **Command**: `/warn`
- **Answer**:
\`\`\`
⚠️ **Warning System**

Usage: Reply to a message and type /warn
Or: /warn @username [reason]

• 1st Warning: User gets notified
• 2nd Warning: User gets muted for 1 hour  
• 3rd Warning: User gets banned

Only admins can issue warnings.
\`\`\`
- **Aliases**: `warn,warning`
- **Help**: `Warn user (3 warnings = ban)`
- **Allowed only for group**: ✅ Clients

### /settings Command
- **Command**: `/settings`
- **Answer**:
\`\`\`
⚙️ **Group Settings**

Current Settings:
• Anti-spam: ✅ Enabled
• Welcome Message: ✅ Enabled  
• Auto-delete: ❌ Disabled
• Reports: ✅ Enabled
• Flood Protection: ✅ Enabled

**Available Settings:**
/antispam on/off - Toggle spam protection
/welcome on/off - Toggle welcome messages
/reports on/off - Toggle user reports
/autodel on/off - Auto-delete service messages

Only admins can change settings.
\`\`\`
- **Aliases**: `settings,config`
- **Help**: `View and modify group settings`
- **Allowed only for group**: ✅ Clients

### /rules Command
- **Command**: `/rules`
- **Answer**:
\`\`\`
📋 **Group Rules**

1. Be respectful to all members
2. No spam or promotional content
3. No offensive language or harassment  
4. Stay on topic
5. No sharing of illegal content
6. Follow admin instructions
7. Use appropriate usernames and profile pics

⚠️ Breaking rules may result in warnings, mute, or ban.

Report violations to admins using /report
\`\`\`
- **Aliases**: `rules,rule`
- **Help**: `Show group rules`
- **Allowed only for group**: ✅ Clients

### /info Command
- **Command**: `/info`
- **Answer**:
\`\`\`
👤 **User Information**

To get user info:
• Reply to their message and type /info
• Or type /info @username

Information shown:
• User ID and username
• Join date
• Message count
• Warning count
• Admin status

Only available in groups.
\`\`\`
- **Aliases**: `info,profile`
- **Help**: `Get user information`
- **Allowed only for group**: ✅ Clients

### /report Command
- **Command**: `/report`
- **Answer**:
\`\`\`
🚨 **Report System**

Usage: Reply to problematic message and type /report [reason]

Example: /report This user is spamming

Your report will be sent to all admins.
False reports may result in restrictions.

Alternative: Use @admin to call admins quickly.
\`\`\`
- **Aliases**: `report,admin`
- **Help**: `Report message to admins`
- **Allowed only for group**: ✅ Clients

## Step 2: Welcome System Setup

### Auto-Welcome (Use Bot Business Auto-Reply Feature)
- **Trigger**: New member joins
- **Message**:
\`\`\`
🎉 Welcome to {group_name}, {user_name}!

Please read our /rules and enjoy your stay!
Feel free to introduce yourself.

Need help? Type /help for available commands.
\`\`\`

## Step 3: Anti-Spam Setup

### /antispam Command
- **Command**: `/antispam`
- **Answer**:
\`\`\`
🛡️ **Anti-Spam System**

Current Status: ✅ Active

Protected against:
• Link spam
• Repeated messages  
• Excessive forwarding
• Bot-like behavior
• Flood messages

Usage: /antispam on/off (Admin only)

Violations result in automatic mute/ban.
\`\`\`
- **Aliases**: `antispam,spam`
- **Help**: `Toggle anti-spam protection`

## Step 4: Additional Utility Commands

### /pin Command
- **Command**: `/pin`
- **Answer**:
\`\`\`
📌 **Pin Message**

Usage: Reply to a message and type /pin

This will pin the message for all group members.
Only admins can pin messages.

To unpin: /unpin
\`\`\`
- **Aliases**: `pin`
- **Help**: `Pin replied message (Admin only)`

### /stats Command  
- **Command**: `/stats`
- **Answer**:
\`\`\`
📊 **Group Statistics**

👥 Total Members: {member_count}
👑 Admins: {admin_count}  
💬 Messages Today: {daily_messages}
🚫 Banned Users: {banned_count}
⚠️ Active Warnings: {warning_count}

📈 Most Active: {top_user}
🕐 Peak Hours: {peak_time}

Updated: {current_time}
\`\`\`
- **Aliases**: `stats,statistics`
- **Help**: `Show group statistics`

## Step 5: Advanced Features Setup

### Auto-Moderation Rules (Set in Bot Business)
1. **Spam Detection**: Auto-delete messages with 3+ same messages
2. **Link Protection**: Require admin approval for links
3. **Flood Control**: Max 5 messages per minute per user
4. **Bad Words Filter**: Auto-delete and warn for offensive content

### Admin Notifications
- Set up admin group for reports
- Forward all /report messages to admin group
- Send daily statistics to admins

## Step 6: Bot Business Configuration

### General Settings:
- **Bot Name**: Group Manager Bot
- **Description**: Advanced group management and moderation
- **Profile Picture**: Upload a professional bot avatar
- **Timezone**: Set your local timezone

### Auto-Reply Settings:
- Enable for new members (welcome message)
- Enable for specific keywords (rules, help, etc.)
- Set response delay: 1-2 seconds

### Admin Settings:
- Add your Telegram ID as super admin
- Set admin-only commands
- Enable admin notifications

### Group Settings:
- Enable only in groups
- Disable in private chats (except /start)
- Set command cooldown: 3 seconds

## Step 7: Testing Checklist

✅ Test all commands in a test group
✅ Verify admin-only restrictions work
✅ Check welcome message triggers
✅ Test anti-spam detection
✅ Verify user info commands
✅ Test warning system
✅ Check settings modifications
✅ Test report system

## Step 8: Deployment

1. **Save all commands** in Bot Business app
2. **Test thoroughly** in a private test group
3. **Add bot to your main group** as admin
4. **Give bot necessary permissions**:
   - Delete messages
   - Ban users  
   - Pin messages
   - Add new admins
5. **Announce bot features** to group members

## Important Notes:

⚠️ **Bot Business Limitations:**
- No custom JavaScript code execution
- Limited to predefined responses
- No database storage for user data
- No complex logic implementation

💡 **Workarounds:**
- Use aliases for multiple command variations
- Create detailed help messages
- Use auto-reply for common questions
- Set up admin notifications manually

🔧 **Maintenance:**
- Regularly update command responses
- Monitor bot performance
- Update rules and settings as needed
- Keep admin list current

This setup will give you a functional group management bot using Bot Business app's interface!
