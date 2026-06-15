# 🛡️ Cloudrest Mod Application Bot

A Discord.js v14 bot that handles moderator applications via DM, then posts results to a staff channel.

---

## ✨ Features
- **Apply button** in a channel — clean, no commands needed
- **DM-based questions** — private, one at a time
- **Buttons for multiple choice**, numbered list for timezone, free text for written answers
- **5 min timeout** per question — auto-cancels if AFK
- **Time tracking** — records exactly how long the user took
- **Rich embeds** posted to staff channel — with avatar, user ID, join date, all Q&A
- **Staff ping** when a new application arrives
- **Duplicate prevention** — can't start two applications at once

---

## 🚀 Setup Guide

### 1. Create a Discord Bot
1. Go to https://discord.com/developers/applications
2. Click **New Application** → name it (e.g. `Cloudrest Apply`)
3. Go to **Bot** tab → click **Add Bot**
4. Under **Privileged Gateway Intents**, enable:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
5. Copy your **Bot Token**

### 2. Invite the Bot to Your Server
In the **OAuth2 → URL Generator**:
- Scopes: `bot`, `applications.commands`
- Bot Permissions: `Send Messages`, `Embed Links`, `Read Message History`, `Add Reactions`, `Use External Emojis`

### 3. Configure .env
```
cp .env.example .env
```
Fill in:
```
BOT_TOKEN=        # From Discord Developer Portal
CLIENT_ID=        # Bot's application/client ID
GUILD_ID=         # Your server ID (right-click server → Copy ID)
APPLY_CHANNEL_ID= # Channel where the Apply button will appear
LOG_CHANNEL_ID=   # Channel where staff see applications
STAFF_ROLE_ID=    # Role to ping when an app is submitted
```

> To get IDs: Enable **Developer Mode** in Discord settings → right-click anything → **Copy ID**

### 4. Install & Run
```bash
npm install
```

**Post the Apply button (run once):**
```bash
node setup.js
```

**Start the bot:**
```bash
node index.js
```

---

## 📁 File Structure
```
discord-apply-bot/
├── index.js              # Main bot file
├── setup.js              # Run once to post Apply panel
├── .env                  # Your config (never share this!)
├── .env.example          # Template
└── src/
    ├── questions.js       # All 19 questions — edit here
    ├── sessionManager.js  # Tracks active applications
    ├── questionSender.js  # Sends questions, handles answers
    └── applicationPoster.js # Posts results to staff channel
```

---

## ✏️ Customizing Questions
Edit `src/questions.js`. Each question object:
```js
{
  id: "unique_id",           // Used as key in answers object
  section: "Section Name",   // Groups questions in the result embed
  type: "text",              // "text" | "buttons" | "numbered"
  question: "Your question", // Supports **markdown**
  options: ["A", "B", "C"]  // Only for buttons/numbered types
}
```

---

## 🔁 Flow
```
User clicks Apply → Bot checks no active session
  → Bot sends DM welcome message
  → Questions sent one by one
     → text: user types freely
     → buttons: user clicks a button
     → numbered: user types a number
  → 5 min timeout per question
  → On completion: thank you DM sent
  → Staff channel: full application embed posted
  → Staff role pinged
```

---

## ⚠️ Notes
- The bot needs **DM permissions** — users must have DMs open from server members
- Sessions are stored **in memory** — bot restart clears active sessions
- For persistent sessions, you could add a JSON/SQLite store
