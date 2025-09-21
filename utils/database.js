const fs = require("fs").promises
const path = require("path")

class Database {
  constructor() {
    this.dataDir = path.join(__dirname, "../data")
    this.groupsFile = path.join(this.dataDir, "groups.json")
    this.usersFile = path.join(this.dataDir, "users.json")
    this.warningsFile = path.join(this.dataDir, "warnings.json")

    this.init()
  }

  async init() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true })

      // Initialize files if they don't exist
      await this.ensureFileExists(this.groupsFile, {})
      await this.ensureFileExists(this.usersFile, {})
      await this.ensureFileExists(this.warningsFile, {})
    } catch (error) {
      console.error("Database initialization error:", error)
    }
  }

  async ensureFileExists(filePath, defaultData) {
    try {
      await fs.access(filePath)
    } catch {
      await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2))
    }
  }

  async readFile(filePath) {
    try {
      const data = await fs.readFile(filePath, "utf8")
      return JSON.parse(data)
    } catch (error) {
      console.error(`Error reading ${filePath}:`, error)
      return {}
    }
  }

  async writeFile(filePath, data) {
    try {
      await fs.writeFile(filePath, JSON.stringify(data, null, 2))
      return true
    } catch (error) {
      console.error(`Error writing ${filePath}:`, error)
      return false
    }
  }

  // Group Management
  async getGroup(groupId) {
    const groups = await this.readFile(this.groupsFile)
    return groups[groupId] || null
  }

  async saveGroup(groupId, groupData) {
    const groups = await this.readFile(this.groupsFile)
    groups[groupId] = { ...groups[groupId], ...groupData, updatedAt: Date.now() }
    return await this.writeFile(this.groupsFile, groups)
  }

  async deleteGroup(groupId) {
    const groups = await this.readFile(this.groupsFile)
    delete groups[groupId]
    return await this.writeFile(this.groupsFile, groups)
  }

  // User Management
  async getUser(userId) {
    const users = await this.readFile(this.usersFile)
    return users[userId] || null
  }

  async saveUser(userId, userData) {
    const users = await this.readFile(this.usersFile)
    users[userId] = { ...users[userId], ...userData, updatedAt: Date.now() }
    return await this.writeFile(this.usersFile, users)
  }

  // Warning System
  async getWarnings(groupId, userId) {
    const warnings = await this.readFile(this.warningsFile)
    const key = `${groupId}_${userId}`
    return warnings[key] || []
  }

  async addWarning(groupId, userId, reason, adminId) {
    const warnings = await this.readFile(this.warningsFile)
    const key = `${groupId}_${userId}`

    if (!warnings[key]) warnings[key] = []

    warnings[key].push({
      reason,
      adminId,
      timestamp: Date.now(),
      id: Date.now().toString(),
    })

    return await this.writeFile(this.warningsFile, warnings)
  }

  async removeWarning(groupId, userId, warningId) {
    const warnings = await this.readFile(this.warningsFile)
    const key = `${groupId}_${userId}`

    if (warnings[key]) {
      warnings[key] = warnings[key].filter((w) => w.id !== warningId)
      if (warnings[key].length === 0) delete warnings[key]
    }

    return await this.writeFile(this.warningsFile, warnings)
  }

  async clearWarnings(groupId, userId) {
    const warnings = await this.readFile(this.warningsFile)
    const key = `${groupId}_${userId}`
    delete warnings[key]
    return await this.writeFile(this.warningsFile, warnings)
  }
}

module.exports = new Database()
