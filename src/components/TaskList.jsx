import { useState } from 'react'
import { format } from 'date-fns'
import {
  Plus,
  ChevronRight,
  ChevronDown,
  Circle,
  CheckCircle2,
  Flag,
  Calendar,
} from 'lucide-react'
import { useStorage } from '../contexts/StorageContext'

const priorityColors = {
  1: 'text-red-500',
  2: 'text-orange-500',
  3: 'text-blue-500',
  4: 'text-gray-400',
}

export default function TaskList({
  project,
  view,
  projectId,
  tasks,
  settings,
  onSelectTask,
  selectedTaskId,
  onOpenAddTask,
}) {
  const { toggleTask } = useStorage()
  const [expandedSections, setExpandedSections] = useState({})

  const filterTasks = (list) => {
    if (view === 'today') {
      return list.filter(
        (t) =>
          t.date &&
          format(new Date(t.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
      )
    }
    if (view === 'upcoming') {
      return list.filter((t) => t.date && new Date(t.date) > new Date())
    }
    if (view === 'completed') {
      return list.filter((t) => t.completed)
    }
    if (view === 'project' && projectId) {
      return list.filter((t) => t.projectId === projectId)
    }
    return list.filter((t) => !t.projectId || t.projectId === 'inbox')
  }

  const filtered = filterTasks(tasks)
  const incomplete = filtered.filter((t) => !t.completed)
  const completed = filtered.filter((t) => t.completed)
  const grouped = filtered.reduce((acc, t) => {
    const key = t.section || 'default'
    if (!acc[key]) acc[key] = []
    acc[key].push(t)
    return acc
  }, {})


  const sections = Object.entries(grouped)
  const defaultTasks = grouped.default || []

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50">
        <h1 className="text-2xl font-display font-semibold">{project?.name || 'Inbox'}</h1>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-auto p-6">
        {sections.length > 1 ? (
          sections.map(([section, sectionTasks]) => {
            const isExpanded = expandedSections[section] !== false
            const completed = sectionTasks.filter((t) => t.completed).length
            return (
              <div key={section} className="mb-6">
                <button
                  onClick={() =>
                    setExpandedSections((s) => ({ ...s, [section]: !isExpanded }))
                  }
                  className="flex items-center gap-2 w-full text-left py-2"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                  )}
                  <span className="font-medium">
                    {section === 'default' ? 'Tasks' : section}
                  </span>
                  <span className="text-sm text-gray-500">
                    {completed}/{sectionTasks.length}
                  </span>
                  {sectionTasks.some((t) => t.date && format(new Date(t.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')) && (
                    <span className="text-xs px-2 py-0.5 rounded bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
                      Today
                    </span>
                  )}
                </button>
                {isExpanded && (
                  <div className="space-y-1 ml-7">
                    {sectionTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        isSelected={selectedTaskId === task.id}
                        onToggle={() => toggleTask(task.id)}
                        onClick={() => onSelectTask(task.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })
        ) : (
          <div className="space-y-1">
            {incomplete.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                isSelected={selectedTaskId === task.id}
                onToggle={() => toggleTask(task.id)}
                onClick={() => onSelectTask(task.id)}
              />
            ))}
            {completed.length > 0 && incomplete.length > 0 && (
              <div className="my-4 border-t border-gray-200 dark:border-gray-700" />
            )}
            {completed.length > 0 && (
              <>
                {completed.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    isSelected={selectedTaskId === task.id}
                    onToggle={() => toggleTask(task.id)}
                    onClick={() => onSelectTask(task.id)}
                  />
                ))}
              </>
            )}
          </div>
        )}

        {/* Add task */}
        <button
          onClick={() => onOpenAddTask?.()}
          className="mt-4 flex items-center gap-2 py-2 text-gray-500 hover:text-primary-500 transition"
        >
          <Plus className="w-5 h-5" />
          <span>Add task</span>
        </button>
      </div>
    </div>
  )
}

function TaskRow({ task, isSelected, onToggle, onClick }) {
  const PriorityIcon = Flag
  return (
    <div
      onClick={() => onClick()}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition ${
        isSelected
          ? 'bg-primary-100 dark:bg-primary-900/30'
          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation()
          onToggle()
        }}
        className="shrink-0"
      >
        {task.completed ? (
          <CheckCircle2 className="w-5 h-5 text-primary-500" />
        ) : (
          <Circle className="w-5 h-5 text-gray-400 hover:text-primary-500" />
        )}
      </button>
      <span
        className={`flex-1 truncate ${task.completed ? 'line-through text-primary-500' : ''}`}
      >
        {task.title}
      </span>
      {task.priority && task.priority < 4 && (
        <PriorityIcon className={`w-4 h-4 shrink-0 ${priorityColors[task.priority]}`} />
      )}
      {task.date && (
        <span className="text-xs text-gray-500 shrink-0">
          {format(new Date(task.date), 'MMM d')}
        </span>
      )}
    </div>
  )
}
