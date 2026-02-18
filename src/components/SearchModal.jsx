import { useState, useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { format } from 'date-fns'

export default function SearchModal({ tasks, projects, onClose, onSelectTask }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const filtered = query.trim()
    ? tasks.filter(
        (t) =>
          t.title?.toLowerCase().includes(query.toLowerCase()) ||
          t.description?.toLowerCase().includes(query.toLowerCase())
      )
    : tasks.slice(0, 10)

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-gray-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 p-3 border-b border-gray-200 dark:border-gray-700">
          <Search className="w-5 h-5 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filtered[0]) {
                onSelectTask(filtered[0].id)
                onClose()
              }
            }}
            placeholder="Search tasks..."
            className="flex-1 bg-transparent outline-none"
          />
          <kbd className="hidden sm:inline px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded">Esc</kbd>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="max-h-80 overflow-auto">
          {filtered.length === 0 ? (
            <p className="p-4 text-gray-500 text-center">No tasks found</p>
          ) : (
            filtered.map((task) => (
              <button
                key={task.id}
                onClick={() => {
                  onSelectTask(task.id)
                  onClose()
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700/50 last:border-0"
              >
                <span className={`flex-1 truncate ${task.completed ? 'line-through text-primary-500' : ''}`}>
                  {task.title}
                </span>
                <span className="text-xs text-gray-500">
                  {projects.find((p) => p.id === task.projectId)?.name || task.projectId}
                </span>
                {task.date && (
                  <span className="text-xs text-gray-500">
                    {format(new Date(task.date), 'MMM d')}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
        <p className="p-2 text-xs text-gray-400 text-center">
          Press Enter to open first result • Esc to close
        </p>
      </div>
    </div>
  )
}
