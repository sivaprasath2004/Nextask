import { useState } from 'react'
import { format } from 'date-fns'
import { Circle, CheckCircle2, Flag, Calendar } from 'lucide-react'
import { useStorage } from '../contexts/StorageContext'

const priorityLabels = { 1: 'P1', 2: 'P2', 3: 'P3', 4: 'P4' }
const priorityColors = { 1: 'text-red-500', 2: 'text-orange-500', 3: 'text-blue-500', 4: 'text-gray-400' }

export default function FiltersView({ tasks, projects, onSelectTask, onToggleTask }) {
  const [filterProject, setFilterProject] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterLabel, setFilterLabel] = useState('all')
  const [filterDate, setFilterDate] = useState('all')

  const labels = [...new Set(tasks.flatMap((t) => t.labels || []))].filter(Boolean)

  const filtered = tasks.filter((t) => {
    if (filterProject !== 'all' && t.projectId !== filterProject) return false
    if (filterPriority !== 'all' && (t.priority || 4) !== parseInt(filterPriority)) return false
    if (filterLabel !== 'all' && !(t.labels || []).includes(filterLabel)) return false
    if (filterDate === 'today') {
      if (!t.date) return false
      if (format(new Date(t.date), 'yyyy-MM-dd') !== format(new Date(), 'yyyy-MM-dd')) return false
    } else if (filterDate === 'overdue') {
      if (!t.date) return false
      if (new Date(t.date) >= new Date()) return false
    } else if (filterDate === 'no-date' && t.date) return false
    return true
  })

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-semibold mb-4">Filters & Labels</h1>
        <p className="text-gray-500 text-sm mb-4">
          Filter tasks by project, priority, label, or date.
        </p>
        <div className="flex flex-wrap gap-3">
          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50 text-sm"
          >
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50 text-sm"
          >
            <option value="all">All priorities</option>
            {[1, 2, 3, 4].map((p) => (
              <option key={p} value={p}>{priorityLabels[p]}</option>
            ))}
          </select>
          <select
            value={filterLabel}
            onChange={(e) => setFilterLabel(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50 text-sm"
          >
            <option value="all">All labels</option>
            {labels.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <select
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50 text-sm"
          >
            <option value="all">Any date</option>
            <option value="today">Today</option>
            <option value="overdue">Overdue</option>
            <option value="no-date">No date</option>
          </select>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-6">
        <div className="space-y-1">
          {filtered.map((task) => (
            <div
              key={task.id}
              onClick={() => onSelectTask(task.id)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <button
                onClick={(e) => { e.stopPropagation(); onToggleTask(task.id); }}
                className="shrink-0"
              >
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-primary-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400" />
                )}
              </button>
              <span className={`flex-1 ${task.completed ? 'line-through text-primary-500' : ''}`}>
                {task.title}
              </span>
              {task.priority < 4 && (
                <Flag className={`w-4 h-4 ${priorityColors[task.priority]}`} />
              )}
              {task.date && (
                <span className="text-xs text-gray-500">
                  {format(new Date(task.date), 'MMM d')}
                </span>
              )}
              <span className="text-xs text-gray-400">
                {projects.find((p) => p.id === task.projectId)?.name || '-'}
              </span>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-gray-500 text-center py-8">No tasks match your filters</p>
          )}
        </div>
      </div>
    </div>
  )
}
