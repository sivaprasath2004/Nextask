const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Database = require('better-sqlite3')

const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'nextask-jwt-secret-change-in-production'

const dbPath = path.join(__dirname, 'users.db')
const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

app.use(cors({ origin: '*' }))
app.use(express.json())

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' })
  }
}

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name required' })
    }
    const hash = await bcrypt.hash(password, 10)
    const stmt = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)')
    stmt.run(email.toLowerCase(), hash, name)
    const user = db.prepare('SELECT id, email, name FROM users WHERE email = ?').get(email.toLowerCase())
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' })
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } })
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'Email already registered' })
    }
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' })
    }
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase())
    if (!user) return res.status(401).json({ error: 'Invalid email or password' })
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' })
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' })
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT id, email, name FROM users WHERE id = ?').get(req.user.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json(user)
})

// Sync with user's MongoDB (tasks stored locally, optional sync)
app.post('/api/sync', authMiddleware, async (req, res) => {
  try {
    const { mongoUri, data } = req.body
    if (!mongoUri || !data) return res.status(400).json({ error: 'mongoUri and data required' })
    const { MongoClient } = await import('mongodb')
    const client = new MongoClient(mongoUri)
    await client.connect()
    const database = client.db('nextask')
    const col = database.collection(`sync_${req.user.id}`)
    const remote = await col.findOne({ _id: 'data' })
    let merged = data
    if (remote && remote.data) {
      const local = data
      const r = remote.data
      const projects = [...(local.projects || [])]
      for (const p of r.projects || []) {
        if (!projects.find(x => x.id === p.id)) projects.push(p)
      }
      const tasks = [...(local.tasks || [])]
      for (const t of r.tasks || []) {
        const ex = tasks.find(x => x.id === t.id)
        if (!ex) tasks.push(t)
        else if (new Date(t.updatedAt || 0) > new Date(ex.updatedAt || 0)) {
          tasks[tasks.indexOf(ex)] = t
        }
      }
      merged = { ...local, projects, tasks }
    }
    await col.replaceOne({ _id: 'data' }, { data: merged, updatedAt: new Date() }, { upsert: true })
    await client.close()
    res.json({ data: merged })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/api/sync', authMiddleware, async (req, res) => {
  try {
    const { mongoUri } = req.query
    if (!mongoUri) return res.status(400).json({ error: 'mongoUri required' })
    const { MongoClient } = await import('mongodb')
    const client = new MongoClient(mongoUri)
    await client.connect()
    const database = client.db('nextask')
    const col = database.collection(`sync_${req.user.id}`)
    const doc = await col.findOne({ _id: 'data' })
    await client.close()
    res.json({ data: doc?.data || null })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.listen(PORT, () => {
  console.log(`NexTask Auth Server running on http://localhost:${PORT}`)
})
