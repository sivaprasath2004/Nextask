import { useState, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import {
  X,
  Calendar,
  Flag,
  MapPin,
  Bell,
  Plus,
  Paperclip,
  CheckCircle2,
  Circle,
} from 'lucide-react'
import { useStorage } from '../contexts/StorageContext'
import { format } from 'date-fns'

const priorityOptions = [
  { id: 1, label: 'Priority 1', color: 'text-red-500' },
  { id: 2, label: 'Priority 2', color: 'text-orange-500' },
  { id: 3, label: 'Priority 3', color: 'text-blue-500' },
  { id: 4, label: 'Priority 4', color: 'text-gray-400' },
]

export default function TaskDetail({ task, projects, onClose }) {
  const { user } = useAuth()
  const { updateTask, toggleTask } = useStorage()
  const [comment, setComment] = useState('')
  const labelInputRef = useRef(null)

  if (!task) return null

  const handleUpdate = (updates) => {
    updateTask(task.id, { ...updates, updatedAt: new Date().toISOString() })
  }

  const addSubTask = () => {
    const subTasks = [...(task.subTasks || [])]
    subTasks.push({ id: crypto.randomUUID(), title: 'New sub-task', completed: false })
    handleUpdate({ subTasks })
  }

  const toggleSubTask = (idx) => {
    const subTasks = [...(task.subTasks || [])]
    subTasks[idx] = { ...subTasks[idx], completed: !subTasks[idx].completed }
    handleUpdate({ subTasks })
  }

  const updateSubTask = (idx, title) => {
    const subTasks = [...(task.subTasks || [])]
    subTasks[idx] = { ...subTasks[idx], title }
    handleUpdate({ subTasks })
  }

  const addComment = () => {
    if (!comment.trim()) return
    const comments = [...(task.comments || [])]
    comments.push({
      id: crypto.randomUUID(),
      text: comment.trim(),
      createdAt: new Date().toISOString(),
    })
    handleUpdate({ comments })
    setComment('')
  }

  const completedSubs = (task.subTasks || []).filter((s) => s.completed).length
  const totalSubs = (task.subTasks || []).length

  return (
    <div className="w-[420px] flex flex-col bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 shrink-0">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <span className="text-sm text-gray-500">#{task.projectId || 'inbox'}</span>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        {/* Main task */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-start gap-3">
            <button
              onClick={() => toggleTask(task.id)}
              className="shrink-0 mt-0.5"
            >
              {task.completed ? (
                <CheckCircle2 className="w-6 h-6 text-primary-500" />
              ) : (
                <Circle className="w-6 h-6 text-gray-400" />
              )}
            </button>
            <div className="flex-1 min-w-0">
              <input
                value={task.title}
                onChange={(e) => handleUpdate({ title: e.target.value })}
                className="w-full text-lg font-medium bg-transparent outline-none border-none focus:ring-0"
              />
              <div className="text-sm text-gray-500 mt-1">= Description</div>
            </div>
          </div>
        </div>

        {/* Sub-tasks */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Sub-tasks</span>
            <span className="text-sm text-gray-500">
              {completedSubs}/{totalSubs}
            </span>
          </div>
          <div className="space-y-2">
            {(task.subTasks || []).map((st, idx) => (
              <div key={st.id} className="flex items-center gap-2">
                <button onClick={() => toggleSubTask(idx)} className="shrink-0">
                  {st.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-primary-500" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                <input
                  value={st.title}
                  onChange={(e) => updateSubTask(idx, e.target.value)}
                  className="flex-1 bg-transparent outline-none text-sm border-b border-transparent hover:border-gray-200 focus:border-primary-500"
                />
              </div>
            ))}
          </div>
          <button
            onClick={addSubTask}
            className="mt-2 flex items-center gap-2 text-sm text-primary-500 hover:text-primary-600"
          >
            <Plus className="w-4 h-4" />
            Add sub-task
          </button>
        </div>

        {/* Comments */}
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white text-sm">
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addComment()}
              placeholder="Comment"
              className="flex-1 bg-transparent outline-none border-b border-gray-200 dark:border-gray-600 focus:border-primary-500"
            />
            <Paperclip className="w-5 h-5 text-gray-400" />
          </div>
          {(task.comments || []).map((c) => (
            <div key={c.id} className="mt-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-sm">
              {c.text}
            </div>
          ))}
        </div>

        {/* Right sidebar - properties */}
        <div className="p-4 space-y-4 border-t border-gray-100 dark:border-gray-700">
          <div>
            <label className="block text-sm text-gray-500 mb-1">Project</label>
            <select
              value={task.projectId || 'inbox'}
              onChange={(e) => handleUpdate({ projectId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Date</label>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={task.date ? format(new Date(task.date), 'yyyy-MM-dd') : ''}
                onChange={(e) =>
                  handleUpdate({ date: e.target.value ? new Date(e.target.value).toISOString() : null })
                }
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Deadline</label>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary-500" />
              <input
                type="datetime-local"
                value={
                  task.deadline
                    ? format(new Date(task.deadline), "yyyy-MM-dd'T'HH:mm")
                    : ''
                }
                onChange={(e) =>
                  handleUpdate({
                    deadline: e.target.value ? new Date(e.target.value).toISOString() : null,
                  })
                }
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Priority</label>
            <select
              value={task.priority || 4}
              onChange={(e) => handleUpdate({ priority: parseInt(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            >
              {priorityOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Labels</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {(task.labels || []).map((l, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm"
                >
                  {l}
                  <button
                    onClick={() => {
                      const labels = [...(task.labels || [])]
                      labels.splice(i, 1)
                      handleUpdate({ labels })
                    }}
                    className="hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                ref={labelInputRef}
                type="text"
                placeholder="Type a label"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    const v = e.target.value.trim()
                    if (v) {
                      handleUpdate({ labels: [...(task.labels || []), v] })
                      e.target.value = ''
                    }
                  }
                }}
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  const v = labelInputRef.current?.value?.trim()
                  if (v) {
                    handleUpdate({ labels: [...(task.labels || []), v] })
                    labelInputRef.current.value = ''
                  }
                }}
                className="px-3 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Reminders</label>
            <div className="space-y-2">
              {(task.reminders || []).map((r, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary-500 shrink-0" />
                  <input
                    type="datetime-local"
                    value={r.date ? format(new Date(r.date), "yyyy-MM-dd'T'HH:mm") : ''}
                    onChange={(e) => {
                      const reminders = [...(task.reminders || [])]
                      reminders[i] = { ...r, date: e.target.value ? new Date(e.target.value).toISOString() : null }
                      handleUpdate({ reminders })
                    }}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50 text-sm"
                  />
                  <button onClick={() => handleUpdate({ reminders: (task.reminders || []).filter((_, idx) => idx !== i) })} className="text-red-500 text-sm">×</button>
                </div>
              ))}
              <button
                onClick={() => handleUpdate({ reminders: [...(task.reminders || []), { date: new Date(Date.now() + 3600000).toISOString() }] })}
                className="flex items-center gap-2 text-sm text-primary-500 hover:text-primary-600"
              >
                <Plus className="w-4 h-4" />
                Add reminder
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">Location</label>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-500 shrink-0" />
              <input
                type="text"
                value={task.location || ''}
                onChange={(e) => handleUpdate({ location: e.target.value })}
                placeholder="Add location"
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
