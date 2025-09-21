# 🤖 TELEGRAM GROUP MANAGEMENT BOT - BOT BUSINESS APP COMMANDS

## 📋 SETUP INSTRUCTIONS
1. Bot Business app mein har command ko manually add karna hoga
2. Command field mein command name (without /) type karein
3. Answer field mein response copy-paste karein
4. Wait for answer checkbox sirf specific commands mein enable karein
5. Allowed only for group option enable karein group commands ke liye

---

## 🚀 BASIC COMMANDS

### Command: start
**Answer:**
\`\`\`
🤖 Welcome to Group Management Bot!

I'm here to help manage your Telegram groups effectively.

📋 Available Commands:
• /help - Show all commands
• /rules - View group rules
• /info - Group information
• /admins - List group admins

👮‍♂️ Admin Commands:
• /ban - Ban a user
• /unban - Unban a user
• /kick - Kick a user
• /mute - Mute a user
• /unmute - Unmute a user
• /warn - Warn a user
• /setrules - Set group rules
• /welcome - Set welcome message

🔧 Settings:
• /settings - Group settings
• /antiflood - Anti-flood settings
• /antispam - Anti-spam settings

For detailed help, use /help [command]
\`\`\`
**Aliases:** hi, hello, menu
**Help:** Start the bot and show main menu
**Allowed only for group:** ✅ Enabled

---

### Command: help
**Answer:**
\`\`\`
📚 GROUP MANAGEMENT BOT HELP

🔹 BASIC COMMANDS:
/start - Bot welcome message
/help - This help menu
/rules - View group rules
/info - Group information
/admins - List all admins
/id - Get your user ID
/chatid - Get chat ID

🔹 MODERATION COMMANDS (Admin Only):
/ban [reply/username] - Ban user
/unban [username/ID] - Unban user
/kick [reply/username] - Kick user
/mute [reply/username] [time] - Mute user
/unmute [reply/username] - Unmute user
/warn [reply/username] [reason] - Warn user
/warns [reply/username] - Check warnings
/resetwarns [reply/username] - Reset warnings
/del - Delete replied message
/purge - Delete multiple messages

🔹 GROUP SETTINGS (Admin Only):
/setrules [rules] - Set group rules
/welcome [message] - Set welcome message
/goodbye [message] - Set goodbye message
/antiflood [on/off] - Toggle anti-flood
/antispam [on/off] - Toggle anti-spam
/lock [type] - Lock content type
/unlock [type] - Unlock content type

🔹 INFORMATION:
/stats - Group statistics
/report - Report to admins
/pin - Pin replied message
/unpin - Unpin message

🔹 ADVANCED SETTINGS (Admin Only):
/groupconfig - Main group configuration panel
/setwelcome - Welcome message settings
/setrestrictions - Content type restrictions
/setlogging - Configure logging options
/setautomod - Auto-moderation settings
/exportdata - Export group data

Use /help [command] for detailed info about specific command.
\`\`\`
**Help:** Show complete help menu
**Allowed only for group:** ✅ Enabled

---

### Command: rules
**Answer:**
\`\`\`
📜 GROUP RULES

1️⃣ Be respectful to all members
2️⃣ No spam or excessive promotion
3️⃣ No offensive language or harassment
4️⃣ Stay on topic
5️⃣ No sharing of inappropriate content
6️⃣ Follow admin instructions
7️⃣ Use appropriate language
8️⃣ No flooding the chat

⚠️ Breaking rules may result in warnings, mute, or ban.

Admins can update rules using /setrules command.
\`\`\`
**Help:** View group rules
**Allowed only for group:** ✅ Enabled

---

### Command: info
**Answer:**
\`\`\`
ℹ️ GROUP INFORMATION

📊 Group Stats:
• Group Name: {group_name}
• Group ID: {group_id}
• Total Members: {member_count}
• Admins: {admin_count}
• Bots: {bot_count}

⚙️ Current Settings:
• Anti-flood: Enabled
• Anti-spam: Enabled
• Welcome message: Enabled
• Rules: Set
• Warnings limit: 3

🛡️ Security Features:
• Auto-delete spam: ✅
• New member verification: ✅
• Link filtering: ✅
• Media restrictions: ✅

Last updated: {current_date}
\`\`\`
**Help:** Show group information and statistics
**Allowed only for group:** ✅ Enabled

---

### Command: admins
**Answer:**
\`\`\`
👮‍♂️ GROUP ADMINISTRATORS

🔹 Owner:
• @{owner_username} - Group Owner

🔹 Administrators:
• @{admin1} - Administrator
• @{admin2} - Administrator
• @{admin3} - Administrator

🔹 Bot Admins:
• @{bot_name} - Group Management Bot

📞 To contact admins, use /report command or mention them directly.

Total Admins: {admin_count}
\`\`\`
**Help:** List all group administrators
**Allowed only for group:** ✅ Enabled

---

## 👮‍♂️ MODERATION COMMANDS

### Command: ban
**Answer:**
\`\`\`
🚫 BAN USER COMMAND

Usage: /ban [reply to user] [reason]

This command will permanently ban the user from the group.

⚠️ Admin Only Command
📝 Reason is optional but recommended
🔄 Use /unban to reverse this action

Example:
Reply to user's message and type: /ban Spamming

Note: This action is logged and reported to super admin.
\`\`\`
**Help:** Ban a user from the group (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: unban
**Answer:**
\`\`\`
✅ UNBAN USER COMMAND

Usage: /unban [username or user ID]

This command will remove the ban from a user.

⚠️ Admin Only Command
📝 You can use username (@username) or user ID

Examples:
/unban @username
/unban 123456789

Note: User can rejoin the group after unbanning.
\`\`\`
**Help:** Unban a user (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: kick
**Answer:**
\`\`\`
👢 KICK USER COMMAND

Usage: /kick [reply to user] [reason]

This command will remove user from group (they can rejoin).

⚠️ Admin Only Command
📝 Reason is optional
🔄 User can rejoin unless banned

Example:
Reply to user's message and type: /kick Off-topic discussion

Note: This action is logged and reported to super admin.
\`\`\`
**Help:** Kick a user from the group (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: mute
**Answer:**
\`\`\`
🔇 MUTE USER COMMAND

Usage: /mute [reply to user] [time] [reason]

Time formats:
• 5m = 5 minutes
• 1h = 1 hour
• 1d = 1 day
• 1w = 1 week

⚠️ Admin Only Command
📝 Default mute time: 1 hour
🔄 Use /unmute to reverse

Examples:
/mute 30m Spamming
/mute 1d Inappropriate behavior

Note: Muted users cannot send messages.
\`\`\`
**Help:** Mute a user for specified time (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: unmute
**Answer:**
\`\`\`
🔊 UNMUTE USER COMMAND

Usage: /unmute [reply to user]

This command will remove mute restriction from user.

⚠️ Admin Only Command
📝 Reply to user's message to unmute
✅ User can immediately send messages

Example:
Reply to muted user's message and type: /unmute

Note: This action is logged.
\`\`\`
**Help:** Unmute a user (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: warn
**Answer:**
\`\`\`
⚠️ WARN USER COMMAND

Usage: /warn [reply to user] [reason]

Warning system:
• 1st warning: Notice
• 2nd warning: 1 hour mute
• 3rd warning: 24 hour mute
• 4th warning: Permanent ban

⚠️ Admin Only Command
📝 Reason is required
📊 Use /warns to check user warnings

Example:
Reply to user and type: /warn Please follow group rules

Note: All warnings are logged and tracked.
\`\`\`
**Help:** Warn a user (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: warns
**Answer:**
\`\`\`
📊 CHECK USER WARNINGS

Usage: /warns [reply to user]

This will show:
• Total warnings for user
• Warning history with reasons
• Next action if warned again

⚠️ Admin Only Command
📝 Reply to user's message to check

Example:
Reply to user and type: /warns

Warning levels:
1-2 warnings: Safe
3 warnings: Danger zone
4+ warnings: Auto-ban
\`\`\`
**Help:** Check user warnings (Admin only)
**Allowed only for group:** ✅ Enabled

---

### Command: resetwarns
**Answer:**
\`\`\`
🔄 RESET USER WARNINGS

Usage: /resetwarns [reply to user]

This command will:
• Clear all warnings for user
• Reset warning count to 0
• Remove from auto-ban list

⚠️ Admin Only Command
📝 Reply to user's message
✅ Fresh start for user

Example:
Reply to user and type: /resetwarns

Note: This action is logged for transparency.
\`\`\`
**Help:** Reset user warnings (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

## 🛠️ GROUP SETTINGS COMMANDS

### Command: setrules
**Answer:**
\`\`\`
📜 SET GROUP RULES

Usage: /setrules [new rules]

This command will update group rules.

⚠️ Admin Only Command
📝 Type rules after command
💾 Rules are saved automatically

Example:
/setrules
1. Be respectful
2. No spam
3. Stay on topic
4. Follow admin instructions

Current rules will be replaced with new ones.
Use /rules to view current rules.
\`\`\`
**Help:** Set new group rules (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: welcome
**Answer:**
\`\`\`
👋 SET WELCOME MESSAGE

Usage: /welcome [message]

Variables you can use:
• {name} - User's name
• {username} - User's username
• {group} - Group name
• {rules} - Link to rules

⚠️ Admin Only Command
📝 Message will be sent to new members
🎨 Supports formatting (bold, italic)

Example:
/welcome Welcome {name} to {group}! Please read /rules and enjoy your stay.

Use /welcome off to disable welcome messages.
\`\`\`
**Help:** Set welcome message for new members (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: goodbye
**Answer:**
\`\`\`
👋 SET GOODBYE MESSAGE

Usage: /goodbye [message]

Variables you can use:
• {name} - User's name
• {username} - User's username
• {group} - Group name

⚠️ Admin Only Command
📝 Message shown when members leave
🎨 Supports formatting

Example:
/goodbye {name} has left {group}. We'll miss you!

Use /goodbye off to disable goodbye messages.
\`\`\`
**Help:** Set goodbye message (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: antiflood
**Answer:**
\`\`\`
🌊 ANTI-FLOOD SETTINGS

Usage: /antiflood [on/off] [limit]

Current Status: Enabled
Message Limit: 5 messages per 10 seconds
Action: 1 hour mute

⚠️ Admin Only Command
📊 Prevents message flooding
⚡ Auto-mutes flood violators

Examples:
/antiflood on 3 - Allow 3 messages per 10 seconds
/antiflood off - Disable anti-flood

Settings:
• Detection: Real-time
• Action: Auto-mute
• Duration: 1 hour
\`\`\`
**Help:** Configure anti-flood protection (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: antispam
**Answer:**
\`\`\`
🛡️ ANTI-SPAM SETTINGS

Usage: /antispam [on/off]

Current Status: Enabled

Protected against:
• Repeated messages
• Excessive links
• Promotional content
• Bot-like behavior
• Suspicious patterns

⚠️ Admin Only Command
🤖 AI-powered detection
⚡ Auto-delete spam messages

Examples:
/antispam on - Enable protection
/antispam off - Disable protection

Detection accuracy: 95%+
\`\`\`
**Help:** Configure anti-spam protection (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

## 🔒 LOCK/UNLOCK COMMANDS

### Command: lock
**Answer:**
\`\`\`
🔒 LOCK CONTENT TYPES

Usage: /lock [type]

Available types:
• messages - All messages
• media - Photos, videos, files
• links - Web links
• forwards - Forwarded messages
• stickers - Stickers and GIFs
• polls - Polls and quizzes
• games - Games
• bots - Adding bots

⚠️ Admin Only Command
🚫 Restricts content for non-admins

Examples:
/lock media - Block all media
/lock links - Block web links
/lock all - Lock everything

Use /unlock to reverse restrictions.
\`\`\`
**Help:** Lock content types (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: unlock
**Answer:**
\`\`\`
🔓 UNLOCK CONTENT TYPES

Usage: /unlock [type]

Available types:
• messages - All messages
• media - Photos, videos, files
• links - Web links
• forwards - Forwarded messages
• stickers - Stickers and GIFs
• polls - Polls and quizzes
• games - Games
• bots - Adding bots

⚠️ Admin Only Command
✅ Allows content for all members

Examples:
/unlock media - Allow media
/unlock links - Allow web links
/unlock all - Unlock everything

Current restrictions will be removed.
\`\`\`
**Help:** Unlock content types (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

## 📊 INFORMATION COMMANDS

### Command: stats
**Answer:**
\`\`\`
📊 GROUP STATISTICS

👥 Members: {total_members}
👮‍♂️ Admins: {admin_count}
🤖 Bots: {bot_count}

📈 Activity (Last 24h):
• Messages: {message_count}
• New members: {new_members}
• Members left: {left_members}
• Warnings issued: {warnings}
• Bans: {bans}
• Kicks: {kicks}

🛡️ Moderation:
• Spam blocked: {spam_blocked}
• Flood prevented: {flood_prevented}
• Auto-deleted: {auto_deleted}

📅 Group created: {creation_date}
🔄 Last updated: {current_time}
\`\`\`
**Help:** Show detailed group statistics
**Allowed only for group:** ✅ Enabled

---

### Command: report
**Answer:**
\`\`\`
🚨 REPORT TO ADMINS

Usage: /report [reason]

This will notify all admins about an issue.

📝 Please provide clear reason
👮‍♂️ Admins will be notified immediately
⚠️ Don't abuse this feature

Examples:
/report User is spamming
/report Inappropriate content
/report Need admin assistance

Note: False reports may result in restrictions.
All reports are logged for review.
\`\`\`
**Help:** Report issues to group admins
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: id
**Answer:**
\`\`\`
🆔 USER IDENTIFICATION

Your User ID: {user_id}
Your Username: @{username}
Your Name: {first_name} {last_name}

Group Information:
• Group ID: {group_id}
• Group Name: {group_name}
• Your Status: {user_status}

📝 Reply to someone's message with /id to get their ID.

Note: User IDs are unique and never change.
\`\`\`
**Help:** Get your user ID and information
**Allowed only for group:** ✅ Enabled

---

### Command: chatid
**Answer:**
\`\`\`
💬 CHAT INFORMATION

Chat ID: {chat_id}
Chat Type: {chat_type}
Chat Title: {chat_title}

📊 Additional Info:
• Members: {member_count}
• Created: {creation_date}
• Description: {description}

🔗 Invite Link: {invite_link}

Note: Chat ID is used for bot management and integrations.
\`\`\`
**Help:** Get chat ID and information
**Allowed only for group:** ✅ Enabled

---

## 🎯 SUPER ADMIN COMMANDS

### Command: broadcast
**Answer:**
\`\`\`
📢 BROADCAST MESSAGE

Usage: /broadcast [message]

⚠️ SUPER ADMIN ONLY
📡 Sends message to all groups
📊 Delivery report provided

This command will:
• Send message to all connected groups
• Track delivery status
• Provide detailed report

Example:
/broadcast Important announcement for all groups!

Note: Use responsibly. All broadcasts are logged.
\`\`\`
**Help:** Broadcast message to all groups (Super Admin only)
**Wait for answer:** ✅ Enabled

---

### Command: globalban
**Answer:**
\`\`\`
🌐 GLOBAL BAN USER

Usage: /globalban [user_id] [reason]

⚠️ SUPER ADMIN ONLY
🚫 Bans user from all groups
📊 Affects all connected groups

This will:
• Ban user from all groups
• Add to global blacklist
• Prevent joining new groups

Example:
/globalban 123456789 Spam across multiple groups

Note: This is irreversible. Use with extreme caution.
\`\`\`
**Help:** Globally ban user from all groups (Super Admin only)
**Wait for answer:** ✅ Enabled

---

### Command: globalunban
**Answer:**
\`\`\`
🌐 GLOBAL UNBAN USER

Usage: /globalunban [user_id]

⚠️ SUPER ADMIN ONLY
✅ Removes global ban
📊 Affects all connected groups

This will:
• Remove from global blacklist
• Allow joining groups again
• Notify all group admins

Example:
/globalunban 123456789

Note: Individual group bans may still apply.
\`\`\`
**Help:** Remove global ban (Super Admin only)
**Wait for answer:** ✅ Enabled

---

### Command: grouplist
**Answer:**
\`\`\`
📋 CONNECTED GROUPS LIST

⚠️ SUPER ADMIN ONLY

🔹 Active Groups: {active_groups}
🔹 Total Members: {total_members}

Groups:
1. {group1_name} - {members1} members
2. {group2_name} - {members2} members
3. {group3_name} - {members3} members

📊 Statistics:
• Most active: {most_active_group}
• Newest: {newest_group}
• Largest: {largest_group}

🔄 Last updated: {current_time}
\`\`\`
**Help:** List all connected groups (Super Admin only)

---

### Command: backup
**Answer:**
\`\`\`
💾 BACKUP GROUP DATA

Usage: /backup [group_id]

⚠️ SUPER ADMIN ONLY
📦 Creates complete data backup

Backup includes:
• Group settings
• User warnings
• Ban lists
• Message logs
• Admin actions

Example:
/backup -123456789

📁 Backup saved to secure storage
🔐 Encrypted and timestamped
📧 Download link sent privately
\`\`\`
**Help:** Backup group data (Super Admin only)
**Wait for answer:** ✅ Enabled

---

### Command: restore
**Answer:**
\`\`\`
🔄 RESTORE GROUP DATA

Usage: /restore [backup_id] [group_id]

⚠️ SUPER ADMIN ONLY
📦 Restores from backup

This will restore:
• Group settings
• User warnings
• Ban lists
• Admin configurations

Example:
/restore backup_20240321 -123456789

⚠️ WARNING: This will overwrite current data!
📋 Confirmation required before restore
\`\`\`
**Help:** Restore group from backup (Super Admin only)
**Wait for answer:** ✅ Enabled

---

## 🔧 UTILITY COMMANDS

### Command: pin
**Answer:**
\`\`\`
📌 PIN MESSAGE

Usage: Reply to message and type /pin

⚠️ Admin Only Command
📌 Pins message to top of chat
🔔 Notifies all members (optional)

Options:
/pin - Pin with notification
/pin silent - Pin without notification

Example:
Reply to important message and type: /pin

Note: Only one message can be pinned at a time.
\`\`\`
**Help:** Pin a message (Admin only)
**Allowed only for group:** ✅ Enabled

---

### Command: unpin
**Answer:**
\`\`\`
📌 UNPIN MESSAGE

Usage: /unpin

⚠️ Admin Only Command
📌 Removes pinned message
✅ No notification sent

This will:
• Remove current pinned message
• Clear pin notification
• Return chat to normal

Example: /unpin

Note: This action cannot be undone.
\`\`\`
**Help:** Unpin current message (Admin only)
**Allowed only for group:** ✅ Enabled

---

### Command: del
**Answer:**
\`\`\`
🗑️ DELETE MESSAGE

Usage: Reply to message and type /del

⚠️ Admin Only Command
🗑️ Deletes replied message
⚡ Instant removal

This will:
• Delete the replied message
• Remove from chat history
• Log the action

Example:
Reply to unwanted message and type: /del

Note: Deleted messages cannot be recovered.
\`\`\`
**Help:** Delete a message (Admin only)
**Allowed only for group:** ✅ Enabled

---

### Command: purge
**Answer:**
\`\`\`
🧹 PURGE MESSAGES

Usage: Reply to message and type /purge [count]

⚠️ Admin Only Command
🗑️ Deletes multiple messages
📊 Default: 10 messages

This will delete:
• Messages from replied message upward
• Specified number of messages
• All selected messages instantly

Examples:
/purge - Delete 10 messages
/purge 25 - Delete 25 messages

⚠️ WARNING: This action cannot be undone!
\`\`\`
**Help:** Delete multiple messages (Admin only)
**Wait for answer:** ✅ Enabled
**Allowed only for group:** ✅ Enabled

---

### Command: settings
**Answer:**
\`\`\`
⚙️ GROUP SETTINGS PANEL

Current Configuration:

🛡️ Security:
• Anti-flood: ✅ Enabled (5 msg/10sec)
• Anti-spam: ✅ Enabled
• New member verification: ✅ Enabled
• Link filtering: ✅ Enabled

👋 Welcome System:
• Welcome message: ✅ Enabled
• Goodbye message: ✅ Enabled
• Welcome media: ❌ Disabled

🔒 Restrictions:
• Media: ✅ Allowed
• Links: ✅ Allowed
• Forwards: ✅ Allowed
• Stickers: ✅ Allowed

⚠️ Warning System:
• Warnings limit: 3
• Auto-ban: ✅ Enabled
• Warning decay: 30 days

📊 Logging:
• Admin actions: ✅ Enabled
• Member joins/leaves: ✅ Enabled
• Message edits: ❌ Disabled

Use specific commands to modify settings.
\`\`\`
**Help:** View current group settings (Admin only)
**Allowed only for group:** ✅ Enabled

---

## 🎛️ ADVANCED GROUP ADMIN SETTINGS

### Command: groupconfig
**Answer:**
\`\`\`
⚙️ GROUP CONFIGURATION PANEL

Choose what to configure:

🛡️ SECURITY SETTINGS:
/setsecurity - Configure security options
/setverification - New member verification
/setwarnings - Warning system settings

👋 WELCOME SYSTEM:
/setwelcome - Welcome message settings
/
