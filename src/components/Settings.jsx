import { useState, useEffect } from 'react'
import {
  X,
  Search,
  User,
  Settings as Gear,
  Monitor,
  Palette,
  LayoutDashboard,
  Zap,
  BarChart3,
  Bell,
  Cloud,
  Link2,
  Calendar,
  Plus,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useStorage } from '../contexts/StorageContext'
import { useTheme } from '../contexts/ThemeContext'

const sections = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'general', label: 'General', icon: Gear },
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'sidebar', label: 'Sidebar', icon: LayoutDashboard },
  { id: 'quickadd', label: 'Quick Add', icon: Zap },
  { id: 'productivity', label: 'Productivity', icon: BarChart3 },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  // { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'backups', label: 'Backups', icon: Cloud },
  // { id: 'integrations', label: 'Integrations', icon: Link2 },
  { id: 'calendars', label: 'Calendars', icon: Calendar },
]

export default function Settings({ onClose, onAddTeam }) {
  const [active, setActive] = useState('account')
  const [search, setSearch] = useState('')
  const { user, token } = useAuth()
  const { data, updateSettings, syncWithMongo, syncing, mongoConnected, getStoragePath, setStoragePath, hasElectron } = useStorage()
  const { theme, setTheme, autoDark, setAutoDark, themes } = useTheme()
  const settings = data.settings || {}

  const filtered = sections.filter((s) =>
    s.label.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        className="w-full max-w-4xl max-h-[90vh] flex rounded-2xl overflow-hidden bg-white dark:bg-gray-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sidebar */}
        <div className="w-64 flex flex-col border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <div className="p-4">
            <h2 className="font-semibold text-lg">Settings</h2>
            <div className="mt-3 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50 text-sm"
              />
            </div>
          </div>
          <nav className="flex-1 overflow-auto p-2 space-y-0.5">
            {filtered.map((s) => {
              const Icon = s.icon
              return (
                <button
                  key={s.id}
                  onClick={() => setActive(s.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition ${
                    active === s.id
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-medium">{s.label}</span>
                </button>
              )
            })}
          </nav>
          <div className="p-3">
            <button
              onClick={() => { onAddTeam?.(); onClose(); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-400"
            >
              <Plus className="w-4 h-4" />
              Add team
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-6 flex items-start justify-between border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold capitalize">{active}</h3>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6">
            {active === 'account' && (
              <AccountSection user={user} />
            )}
            {active === 'general' && (
              <GeneralSection settings={settings} onUpdate={updateSettings} />
            )}
            {active === 'theme' && (
              <ThemeSection
                theme={theme}
                setTheme={setTheme}
                autoDark={autoDark}
                setAutoDark={setAutoDark}
                themes={themes}
              />
            )}
            {active === 'sidebar' && (
              <SidebarSection settings={settings} onUpdate={updateSettings} />
            )}
            {active === 'backups' && (
              <BackupsSection
                token={token}
                settings={settings}
                onUpdate={updateSettings}
                onSync={syncWithMongo}
                syncing={syncing}
                mongoConnected={mongoConnected}
                getStoragePath={getStoragePath}
                setStoragePath={setStoragePath}
                hasElectron={hasElectron}
              />
            )}
            {active === 'reminders' && (
              <RemindersSection settings={settings} onUpdate={updateSettings} />
            )}
            {active === 'quickadd' && (
              <QuickAddSection settings={settings} onUpdate={updateSettings} />
            )}
            {active === 'productivity' && (
              <ProductivitySection settings={settings} onUpdate={updateSettings} />
            )}
            {active === 'notifications' && (
              <NotificationsSection settings={settings} onUpdate={updateSettings} />
            )}
            {active === 'calendars' && (
              <CalendarsSection settings={settings} onUpdate={updateSettings} />
            )}
            {![ 'account','general','theme','sidebar','backups','reminders','quickadd','productivity','notifications','calendars' ].includes(active) && (
              <p className="text-gray-500">Settings for {active} coming soon.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function AccountSection({ user }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm text-gray-500 mb-1">Photo</label>
        <div className="w-16 h-16 rounded-xl bg-primary-500 flex items-center justify-center text-white text-2xl font-medium">
          {user?.name?.[0]?.toUpperCase() || '?'}
        </div>
      </div>
      <div>
        <label className="block text-sm text-gray-500 mb-1">Name</label>
        <p className="font-medium">{user?.name}</p>
      </div>
      <div>
        <label className="block text-sm text-gray-500 mb-1">Email</label>
        <p className="font-medium">{user?.email}</p>
      </div>
      <div className="flex gap-2 text-sm">
        <a href="#" className="text-primary-500 hover:underline">Terms</a>
        <span className="text-gray-400">•</span>
        <a href="#" className="text-primary-500 hover:underline">Privacy</a>
        <span className="text-gray-400">•</span>
        <button className="text-red-500 hover:underline">Delete account</button>
      </div>
    </div>
  )
}

function GeneralSection({ settings, onUpdate }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Language</label>
        <select
          value={settings.language || 'en'}
          onChange={(e) => onUpdate({ language: e.target.value })}
          className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
        >
          <option value="en">English</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Home view</label>
        <select
          value={settings.homeView || 'inbox'}
          onChange={(e) => onUpdate({ homeView: e.target.value })}
          className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
        >
          <option value="inbox">Inbox</option>
          <option value="today">Today</option>
        </select>
      </div>
      <div>
        <h4 className="font-medium mb-3">Date & time</h4>
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-500 mb-1">Time zone</label>
            <select
              value={settings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone}
              onChange={(e) => onUpdate({ timezone: e.target.value })}
              className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            >
              <option value={Intl.DateTimeFormat().resolvedOptions().timeZone}>
                {Intl.DateTimeFormat().resolvedOptions().timeZone}
              </option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Time format</label>
            <select
              value={settings.timeFormat || '24h'}
              onChange={(e) => onUpdate({ timeFormat: e.target.value })}
              className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            >
              <option value="24h">24-hour (13:00)</option>
              <option value="12h">12-hour (1:00 PM)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Date format</label>
            <select
              value={settings.dateFormat || 'DD-MM-YYYY'}
              onChange={(e) => onUpdate({ dateFormat: e.target.value })}
              className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            >
              <option value="DD-MM-YYYY">DD-MM-YYYY</option>
              <option value="MM-DD-YYYY">MM-DD-YYYY</option>
            </select>
          </div>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Week start</label>
        <select
          value={settings.weekStart ?? 1}
          onChange={(e) => onUpdate({ weekStart: parseInt(e.target.value) })}
          className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
        >
          <option value="0">Sunday</option>
          <option value="1">Monday</option>
        </select>
      </div>
    </div>
  )
}

function ThemeSection({ theme, setTheme, autoDark, setAutoDark, themes }) {
  const themeOptions = [
    { id: 'light', name: 'Light', preview: 'bg-white border' },
    { id: 'dark', name: 'Dark', preview: 'bg-gray-900 border-gray-700' },
    { id: 'lavender', name: 'Lavender', preview: 'bg-purple-50 border-purple-200' },
    { id: 'slate', name: 'Slate', preview: 'bg-slate-900 border-slate-700' },
  ]
  return (
    <div className="space-y-6">
      <p className="text-gray-600 dark:text-gray-400">
        Personalize NexTask with colors to match your style.
      </p>
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={autoDark}
            onChange={(e) => setAutoDark(e.target.checked)}
            className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
          />
          <span>Auto Dark Mode</span>
        </label>
        <p className="text-sm text-gray-500 mt-1">
          Switch between light and dark based on system preference.
        </p>
      </div>
      <div>
        <h4 className="font-medium mb-3">Your themes</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {themeOptions.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`p-4 rounded-xl border-2 transition ${
                theme === t.id
                  ? 'border-primary-500 ring-2 ring-primary-200'
                  : 'border-gray-200 dark:border-gray-600 hover:border-primary-300'
              } ${t.preview}`}
            >
              <span className="font-medium text-sm">{t.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function SidebarSection({ settings, onUpdate }) {
  const items = [
    { key: 'showInbox', label: 'Inbox' },
    { key: 'showToday', label: 'Today' },
    { key: 'showUpcoming', label: 'Upcoming' },
    { key: 'showFilters', label: 'Filters & Labels' },
    { key: 'showCalendar', label: 'Calendar' },
    { key: 'showCompleted', label: 'Completed' },
  ]
  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium mb-3">Show in sidebar</h4>
        <div className="space-y-2">
          {items.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings[key] !== false}
                onChange={(e) => onUpdate({ [key]: e.target.checked })}
                className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.showTaskCount !== false}
            onChange={(e) => onUpdate({ showTaskCount: e.target.checked })}
            className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
          />
          <span>Show task count</span>
        </label>
      </div>
    </div>
  )
}

function CalendarsSection({ settings, onUpdate }) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const daysOff = settings.daysOff || [0, 6]
  const toggleDay = (i) => {
    const next = daysOff.includes(i) ? daysOff.filter((x) => x !== i) : [...daysOff, i]
    onUpdate({ daysOff: next })
  }
  return (
    <div className="space-y-6">
      <p className="text-gray-600 dark:text-gray-400">
        Configure calendar view and holidays. Sundays are marked as holidays by default.
      </p>
      <div>
        <h4 className="font-medium mb-2">Days off / Holidays</h4>
        <p className="text-sm text-gray-500 mb-3">
          Selected days will be highlighted as holidays in the calendar view.
        </p>
        <div className="flex flex-wrap gap-2">
          {days.map((d, i) => (
            <button
              key={d}
              onClick={() => toggleDay(i)}
              className={`px-3 py-1.5 rounded-lg border ${
                daysOff.includes(i)
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-600'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function BackupsSection({
  token,
  settings,
  onUpdate,
  onSync,
  syncing,
  mongoConnected,
  getStoragePath,
  setStoragePath,
  hasElectron,
}) {
  const [path, setPath] = useState('')
  const [mongoUri, setMongoUri] = useState(settings.mongoUri || '')

  useEffect(() => {
    setMongoUri(settings.mongoUri || '')
  }, [settings.mongoUri])

  useEffect(() => {
    if (hasElectron) getStoragePath().then(setPath)
  }, [hasElectron, getStoragePath])

  return (
    <div className="space-y-6">
      <p className="text-gray-600 dark:text-gray-400">
        Your data is stored locally by default. Add optional MongoDB sync for backup and cross-device access. Everything is free.
      </p>
      {hasElectron && (
        <div>
          <h4 className="font-medium mb-2">Local storage path</h4>
          <div className="flex gap-2">
            <input
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder="Storage path"
              className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
              readOnly
            />
            <button
              onClick={async () => {
                const newPath = prompt('Enter custom storage path:')
                if (newPath) {
                  await setStoragePath(newPath)
                  setPath(newPath)
                  onUpdate({ storagePath: newPath })
                }
              }}
              className="px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600"
            >
              Change
            </button>
          </div>
        </div>
      )}
      <div>
        <h4 className="font-medium mb-2">MongoDB sync (optional)</h4>
        <p className="text-sm text-gray-500 mb-2">
          Enter your MongoDB connection URI to sync local data.
        </p>
        <input
          type="text"
          value={mongoUri}
          onChange={(e) => {
            setMongoUri(e.target.value)
            onUpdate({ mongoUri: e.target.value })
          }}
          placeholder="mongodb://..."
          className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
        />
        <button
          onClick={() => token && onSync(token)}
          disabled={syncing || !mongoUri}
          className="mt-2 px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50"
        >
          {syncing ? 'Syncing...' : mongoConnected ? 'Synced' : 'Sync now'}
        </button>
      </div>
    </div>
  )
}

function RemindersSection({ settings, onUpdate }) {
  return (
    <div className="space-y-6">
      <p className="text-gray-600 dark:text-gray-400">
        All reminder features are free. Configure how you want to be reminded.
      </p>
      <div>
        <label className="block text-sm font-medium mb-2">Automatic reminders</label>
        <select
          value={settings.autoReminder || 'at-time'}
          onChange={(e) => onUpdate({ autoReminder: e.target.value })}
          className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
        >
          <option value="at-time">At time of task</option>
          <option value="before">Before task</option>
        </select>
      </div>
      <div>
        <h4 className="font-medium mb-3">How would you like to get reminded?</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.desktopNotif !== false}
              onChange={(e) => onUpdate({ desktopNotif: e.target.checked })}
              className="rounded border-gray-300 text-primary-500"
            />
            <span>Desktop notifications</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.emailNotif || false}
              onChange={(e) => onUpdate({ emailNotif: e.target.checked })}
              className="rounded border-gray-300 text-primary-500"
            />
            <span>Emails</span>
          </label>
        </div>
      </div>
    </div>
  )
}

function QuickAddSection({ settings, onUpdate }) {
  const actions = [
    { id: 'date', label: 'Date' },
    { id: 'assignee', label: 'Assignee' },
    { id: 'priority', label: 'Priority' },
    { id: 'reminders', label: 'Reminders' },
    { id: 'labels', label: 'Labels' },
    { id: 'deadline', label: 'Deadline' },
  ]
  const active = settings.quickAddActions || ['date','assignee','priority','reminders']
  const toggle = (id) => {
    const next = active.includes(id) ? active.filter((x) => x !== id) : [...active, id]
    onUpdate({ quickAddActions: next })
  }
  return (
    <div className="space-y-6">
      <p className="text-gray-600 dark:text-gray-400">
        Choose which actions appear when quickly adding a task.
      </p>
      <div>
        <h4 className="font-medium mb-3">Show task actions</h4>
        <div className="flex flex-wrap gap-2">
          {actions.map((a) => (
            <button
              key={a.id}
              onClick={() => toggle(a.id)}
              className={`px-4 py-2 rounded-lg border transition ${
                active.includes(a.id)
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-600'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.showActionLabels !== false}
            onChange={(e) => onUpdate({ showActionLabels: e.target.checked })}
            className="rounded border-gray-300 text-primary-500"
          />
          <span>Show action labels</span>
        </label>
      </div>
    </div>
  )
}

function ProductivitySection({ settings, onUpdate }) {
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
  const daysOff = settings.daysOff || [0, 6]
  const toggleDay = (i) => {
    const next = daysOff.includes(i) ? daysOff.filter((x) => x !== i) : [...daysOff, i]
    onUpdate({ daysOff: next })
  }
  return (
    <div className="space-y-6">
      <p className="text-gray-600 dark:text-gray-400">
        Set goals and celebrate progress. All features free.
      </p>
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.karmaEnabled || false}
            onChange={(e) => onUpdate({ karmaEnabled: e.target.checked })}
            className="rounded border-gray-300 text-primary-500"
          />
          <span>Enable Karma / streaks</span>
        </label>
      </div>
      <div>
        <h4 className="font-medium mb-2">Goals</h4>
        <div className="flex gap-4">
          <div>
            <label className="block text-sm text-gray-500 mb-1">Daily tasks</label>
            <input
              type="number"
              min="1"
              value={settings.dailyGoal ?? 5}
              onChange={(e) => onUpdate({ dailyGoal: parseInt(e.target.value) || 5 })}
              className="w-24 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Weekly tasks</label>
            <input
              type="number"
              min="1"
              value={settings.weeklyGoal ?? 30}
              onChange={(e) => onUpdate({ weeklyGoal: parseInt(e.target.value) || 30 })}
              className="w-24 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            />
          </div>
        </div>
      </div>
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.goalCelebrations !== false}
            onChange={(e) => onUpdate({ goalCelebrations: e.target.checked })}
            className="rounded border-gray-300 text-primary-500"
          />
          <span>Goal celebrations</span>
        </label>
      </div>
      <div>
        <h4 className="font-medium mb-2">Days off</h4>
        <div className="flex flex-wrap gap-2">
          {days.map((d, i) => (
            <button
              key={d}
              onClick={() => toggleDay(i)}
              className={`px-3 py-1.5 rounded-lg border ${
                daysOff.includes(i)
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-600'
              }`}
            >
              {d.slice(0,3)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function NotificationsSection({ settings, onUpdate }) {
  return (
    <div className="space-y-6">
      <p className="text-gray-600 dark:text-gray-400">
        Configure notification preferences.
      </p>
    </div>
  )
}
