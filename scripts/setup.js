const fs = require("fs").promises
const path = require("path")

async function setupBot() {
  console.log("🚀 Setting up Telegram Group Management Bot...\n")

  try {
    // Create data directory
    const dataDir = path.join(__dirname, "../data")
    await fs.mkdir(dataDir, { recursive: true })
    console.log("✅ Created data directory")

    // Create logs directory
    const logsDir = path.join(__dirname, "../logs")
    await fs.mkdir(logsDir, { recursive: true })
    console.log("✅ Created logs directory")

    // Create .env file if it doesn't exist
    const envPath = path.join(__dirname, "../.env")
    try {
      await fs.access(envPath)
      console.log("✅ .env file already exists")
    } catch {
      const envExample = await fs.readFile(path.join(__dirname, "../.env.example"), "utf8")
      await fs.writeFile(envPath, envExample)
      console.log("✅ Created .env file from template")
    }

    // Initialize empty data files
    const dataFiles = [
      { name: "groups.json", content: {} },
      { name: "users.json", content: {} },
      { name: "warnings.json", content: {} },
      { name: "global_bans.json", content: [] },
    ]

    for (const file of dataFiles) {
      const filePath = path.join(dataDir, file.name)
      try {
        await fs.access(filePath)
        console.log(`✅ ${file.name} already exists`)
      } catch {
        await fs.writeFile(filePath, JSON.stringify(file.content, null, 2))
        console.log(`✅ Created ${file.name}`)
      }
    }

    console.log("\n🎉 Setup complete!")
    console.log("\n📝 Next steps:")
    console.log("1. Edit .env file with your bot token and super admin ID")
    console.log("2. Run: npm start")
    console.log("3. Add your bot to groups and make it admin")
    console.log("\n💡 Use /help in any chat to see available commands")
  } catch (error) {
    console.error("❌ Setup failed:", error)
    process.exit(1)
  }
}

if (require.main === module) {
  setupBot()
}

module.exports = setupBot
