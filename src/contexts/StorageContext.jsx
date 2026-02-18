import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { v4 as uuid } from 'uuid'

const StorageContext = createContext()

const defaultData = {
  projects: [
    { id: 'inbox', name: 'Inbox', color: '#8b5cf6', order: 0 },
    { id: 'getting-started', name: 'Getting Started', color: '#a78bfa', order: 1 },
  ],
  teams: [],
  tasks: [],
  settings: {
    language: 'en',
    homeView: 'inbox',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timeFormat: '24h',
    dateFormat: 'DD-MM-YYYY',
    weekStart: 1,
    nextWeekDay: 1,
    weekendDay: 6,
    showInbox: true,
    showToday: true,
    showUpcoming: true,
    showFilters: true,
    showCompleted: true,
    showCalendar: true,
    showTaskCount: true,
    quickAddActions: ['date', 'assignee', 'priority', 'reminders'],
    showActionLabels: true,
    autoReminder: 'at-time',
    desktopNotif: true,
    emailNotif: false,
    karmaEnabled: false,
    dailyGoal: 5,
    weeklyGoal: 30,
    goalCelebrations: true,
    daysOff: [0, 6],
    vacationMode: false,
    storagePath: null,
    mongoUri: null,
    lastSync: null,
  },
}

function useElectronStorage() {
  const hasElectron = typeof window !== 'undefined' && window.electronAPI
  const read = useCallback(
    async (key) => {
      if (!hasElectron) {
        const raw = localStorage.getItem(`nextask-${key}`)
        return raw ? JSON.parse(raw) : null
      }
      return window.electronAPI.readLocalData(`${key}.json`)
    },
    [hasElectron]
  )
  const write = useCallback(
    async (key, data) => {
      if (!hasElectron) {
        localStorage.setItem(`nextask-${key}`, JSON.stringify(data))
        return true
      }
      return window.electronAPI.writeLocalData(`${key}.json`, data)
    },
    [hasElectron]
  )
  const getStoragePath = useCallback(async () => {
    if (hasElectron) return window.electronAPI.getCustomStoragePath()
    return 'localStorage'
  }, [hasElectron])
  const setStoragePath = useCallback(
    async (path) => {
      if (hasElectron) return window.electronAPI.setStoragePath(path)
      return false
    },
    [hasElectron]
  )
  return { read, write, getStoragePath, setStoragePath, hasElectron }
}

export function StorageProvider({ children }) {
  const { read, write, getStoragePath, setStoragePath, hasElectron } = useElectronStorage()
  const [data, setData] = useState({ ...defaultData })
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [mongoConnected, setMongoConnected] = useState(false)

  const load = useCallback(async () => {
    const stored = await read('tasks')
    if (stored && stored.projects) {
      setData((prev) => ({ ...defaultData, ...stored }))
    }
    setLoading(false)
  }, [read])

  useEffect(() => {
    load()
  }, [load])

  const save = useCallback(
    async (updates) => {
      const next = { ...data, ...updates }
      setData(next)
      await write('tasks', next)
    },
    [data, write]
  )

  const addProject = useCallback(
    (project) => {
      const p = { ...project, id: project.id || uuid(), order: data.projects.length }
      save({ projects: [...data.projects, p] })
      return p
    },
    [data, save]
  )

  const updateProject = useCallback(
    (id, updates) => {
      const projects = data.projects.map((p) => (p.id === id ? { ...p, ...updates } : p))
      save({ projects })
    },
    [data, save]
  )

  const deleteProject = useCallback(
    (id) => {
      const projects = data.projects.filter((p) => p.id !== id)
      const tasks = data.tasks.filter((t) => t.projectId !== id)
      save({ projects, tasks })
    },
    [data, save]
  )

  const addTask = useCallback(
    (task) => {
      const t = {
        id: uuid(),
        projectId: task.projectId || 'inbox',
        title: task.title || 'New task',
        description: '',
        completed: false,
        subTasks: [],
        comments: [],
        date: null,
        deadline: null,
        priority: 4,
        status: null,
        labels: [],
        reminders: [],
        location: null,
        createdAt: new Date().toISOString(),
        ...task,
      }
      save({ tasks: [...data.tasks, t] })
      return t
    },
    [data, save]
  )

  const updateTask = useCallback(
    (id, updates) => {
      const tasks = data.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t))
      save({ tasks })
    },
    [data, save]
  )

  const deleteTask = useCallback(
    (id) => {
      save({ tasks: data.tasks.filter((t) => t.id !== id) })
    },
    [data, save]
  )

  const toggleTask = useCallback(
    (id) => {
      const tasks = data.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
      save({ tasks })
    },
    [data, save]
  )

  const addTeamMember = useCallback(
    (member) => {
      const teams = [...(data.teams || []), { ...member, id: uuid() }]
      save({ teams })
    },
    [data, save]
  )

  const updateSettings = useCallback(
    (settings) => {
      save({ settings: { ...data.settings, ...settings } })
    },
    [data, save]
  )

  const syncWithMongo = useCallback(async (token) => {
    const uri = data.settings?.mongoUri
    if (!uri || !token) {
      setMongoConnected(false)
      return
    }
    setSyncing(true)
    try {
      const API = import.meta.env.VITE_API_URL || 'http://localhost:3001'
      const pushRes = await fetch(`${API}/api/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ mongoUri: uri, data }),
      })
      if (!pushRes.ok) throw new Error(await pushRes.text())
      const { data: merged } = await pushRes.json()
      if (merged) {
        setData(merged)
        await write('tasks', merged)
      }
      setMongoConnected(true)
      updateSettings({ lastSync: new Date().toISOString() })
    } catch (e) {
      setMongoConnected(false)
    }
    setSyncing(false)
  }, [data, write, updateSettings])

  function mergeData(local, remote) {
    const r = remote || {}
    const projects = [...(local.projects || [])]
    const remoteProjects = r.projects || []
    for (const p of remoteProjects) {
      if (!projects.find((x) => x.id === p.id)) projects.push(p)
    }
    const tasks = [...(local.tasks || [])]
    const remoteTasks = r.tasks || []
    for (const t of remoteTasks) {
      const existing = tasks.find((x) => x.id === t.id)
      if (!existing) tasks.push(t)
      else if (new Date(t.updatedAt || 0) > new Date(existing.updatedAt || 0)) {
        const idx = tasks.indexOf(existing)
        tasks[idx] = t
      }
    }
    return { ...local, projects, tasks }
  }

  return (
    <StorageContext.Provider
      value={{
        data,
        loading,
        syncing,
        mongoConnected,
        save,
        addProject,
        updateProject,
        deleteProject,
        addTask,
        updateTask,
        deleteTask,
        toggleTask,
        addTeamMember,
        updateSettings,
        syncWithMongo,
        getStoragePath,
        setStoragePath,
        hasElectron,
      }}
    >
      {children}
    </StorageContext.Provider>
  )
}

export function useStorage() {
  const ctx = useContext(StorageContext)
  if (!ctx) throw new Error('useStorage must be used within StorageProvider')
  return ctx
}
