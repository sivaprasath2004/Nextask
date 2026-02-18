import { NavLink } from 'react-router-dom'
import {
  Inbox,
  Calendar,
  CalendarDays,
  LayoutGrid,
  CheckCircle2,
  Plus,
  Search,
  Settings,
  HelpCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Hash,
  CalendarRange,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useState } from 'react'
import { format } from 'date-fns'

const navItems = [
  { id: 'inbox', path: '/inbox', icon: Inbox, key: 'showInbox' },
  { id: 'today', path: '/today', icon: Calendar, key: 'showToday' },
  { id: 'upcoming', path: '/upcoming', icon: CalendarDays, key: 'showUpcoming' },
  { id: 'filters', path: '/filters', icon: LayoutGrid, key: 'showFilters' },
  { id: 'calendar', path: '/calendar', icon: CalendarRange, key: 'showCalendar' },
]

export default function Sidebar({ projects, tasks, settings, onOpenSettings, onSearchOpen, onAddTeam, onAddTaskClick, onAddProjectClick, collapsed, onToggleCollapse }) {
  const { user, signout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [projectsExpanded, setProjectsExpanded] = useState(true)

  const countByProject = (id) => {
    if (id === 'inbox') return tasks.filter((t) => !t.projectId || t.projectId === 'inbox').filter((t) => !t.completed).length
    return tasks.filter((t) => t.projectId === id && !t.completed).length
  }

  const todayCount = tasks.filter(
    (t) =>
      !t.completed &&
      t.date &&
      format(new Date(t.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
  ).length

  const completedCount = tasks.filter((t) => t.completed).length

  const showCount = settings.showTaskCount !== false

  return (
    <aside className={`${collapsed ? 'w-16' : 'w-64'} flex flex-col bg-gray-100 dark:bg-gray-800/50 border-r border-gray-200 dark:border-gray-700 shrink-0 transition-all duration-200`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2">
        {!collapsed && (
        <div className="relative flex-1">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 w-full rounded-lg px-2 py-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-medium text-sm">
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <span className="font-medium truncate capitalize">{user?.name || 'User'}</span>
            <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />
          </button>

          {menuOpen && (
            <div className="absolute top-full left-0 mt-1 w-56 rounded-xl bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                <p className="font-medium">{user?.name}</p>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
              <button
                onClick={() => { onOpenSettings(); setMenuOpen(false); }}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>
              <button
                onClick={() => { signout(); setMenuOpen(false); }}
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
              >
                Log out
              </button>
            </div>
          )}
        </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 shrink-0"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Quick actions */}
      <div className={`p-3 space-y-1 ${collapsed ? 'flex flex-col items-center' : ''}`}>
        <NavLink
          to="/inbox"
          onClick={() => onAddTaskClick?.()}
          title="Add task"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl font-medium transition ${collapsed ? 'p-2 justify-center' : 'px-3 py-2.5'} ${
              isActive ? 'bg-primary-500 text-white' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`
          }
        >
          <Plus className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Add task</span>}
        </NavLink>
        <button
          onClick={onSearchOpen}
          title="Search"
          className={`w-full flex items-center gap-3 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition ${collapsed ? 'p-2 justify-center' : 'px-3 py-2.5'}`}
        >
          <Search className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Q Search</span>}
        </button>
      </div>

      {/* Nav items - Inbox, Today, Upcoming, Filters, Calendar */}
      <nav className={`flex-1 overflow-auto min-h-0 ${collapsed ? 'px-2 py-1 flex flex-col items-center' : 'px-3 space-y-0.5'}`}>
        {navItems.map((item) => {
          if (settings[item.key] === false) return null
          const Icon = item.icon
          const count =
            item.id === 'inbox' ? countByProject('inbox') :
            item.id === 'today' ? todayCount :
            item.id === 'upcoming' ? tasks.filter((t) => !t.completed && t.date).length :
            item.id === 'calendar' ? 0 : 0
          return (
            <NavLink
              key={item.id}
              to={item.path}
              title={item.id}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 rounded-xl transition ${collapsed ? 'p-2 justify-center' : 'px-3 py-2.5'} ${
                  isActive ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`
              }
            >
              <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span className="capitalize">{item.id}</span>}
              </div>
              {showCount && count > 0 && item.id !== 'filters' && item.id !== 'calendar' && (
                <span className="text-sm text-gray-500 dark:text-gray-400">{count}</span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Projects - scrollable - hide when collapsed */}
      {!collapsed && (
      <div className="flex flex-col  border-t border-gray-200 dark:border-gray-700" style={{minHeight:"40%"}}>
        <div className="p-3 shrink-0">
          <button
            onClick={() => setProjectsExpanded(!projectsExpanded)}
            className="w-full flex items-center justify-between px-2 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400"
          >
            <span>Projects</span>
            <ChevronDown className={`w-4 h-4 transition ${projectsExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
        {projectsExpanded && (
          <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-2 max-h-48">
            <div className="space-y-0.5">
              {projects
                .filter((p) => p.id !== 'inbox')
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((project) => (
                  <NavLink
                    key={project.id}
                    to={`/project/${project.id}`}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded-lg transition ${
                        isActive ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`
                    }
                  >
                    <Hash className="w-4 h-4 shrink-0" />
                    <span className="truncate flex-1">{project.name}</span>
                    {showCount && (
                      <span className="text-sm text-gray-500">{countByProject(project.id)}</span>
                    )}
                  </NavLink>
                ))}
              <button
                onClick={onAddProjectClick}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-primary-500 w-full"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm">New project</span>
              </button>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Completed - below Projects */}
      {!collapsed && settings.showCompleted !== false && (
        <div className="p-3 border-t border-gray-200 dark:border-gray-700 shrink-0">
          <NavLink
            to="/completed"
            className={({ isActive }) =>
              `flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl transition ${
                isActive ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`
            }
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Completed</span>
            </div>
            {showCount && completedCount > 0 && (
              <span className="text-sm text-gray-500 dark:text-gray-400">{completedCount}</span>
            )}
          </NavLink>
        </div>
      )}

      <div className={`p-3 shrink-0 ${collapsed ? 'flex flex-col items-center' : ''}`}>
        <button
          onClick={onAddTeam}
          title="Add team"
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-400"
        >
          <Plus className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Add team</span>}
        </button>
        <button
          onClick={onOpenSettings}
          title="Help"
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-400"
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Help & resources</span>}
        </button>
      </div>
    </aside>
  )
}
