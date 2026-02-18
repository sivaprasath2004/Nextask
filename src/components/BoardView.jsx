import { useState } from 'react'
import { format } from 'date-fns'
import { Plus, Circle, CheckCircle2 } from 'lucide-react'

const columns = [
  { id: 'no-status', title: 'No status', color: 'bg-gray-100 dark:bg-gray-800' },
  { id: 'todo', title: 'To Do', color: 'bg-blue-50 dark:bg-blue-900/20' },
  { id: 'in-progress', title: 'In progress', color: 'bg-amber-50 dark:bg-amber-900/20' },
  { id: 'done', title: 'Done', color: 'bg-green-50 dark:bg-green-900/20' },
]

const priorityColors = { 1: 'border-l-red-500', 2: 'border-l-orange-500', 3: 'border-l-blue-500', 4: 'border-l-gray-300' }

export default function BoardView({
  tasks,
  projectId,
  view,
  onSelectTask,
  onToggleTask,
  onAddTask,
  onUpdateTask,
}) {
  const [addTaskColumn, setAddTaskColumn] = useState(null)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [draggedTask, setDraggedTask] = useState(null)
  const [dragOverColumn, setDragOverColumn] = useState(null)

  const filterTasksByView = (list) => {
    if (view === 'today') {
      return list.filter((t) => t.date && format(new Date(t.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd'))
    }
    if (view === 'upcoming') return list.filter((t) => t.date && new Date(t.date) > new Date())
    if (view === 'completed') return list.filter((t) => t.completed)
    if (view === 'project' && projectId) return list.filter((t) => t.projectId === projectId)
    return list.filter((t) => !t.projectId || t.projectId === 'inbox')
  }

  const filteredTasks = filterTasksByView(tasks)

  const getColumnForTask = (t) => {
    if (t.completed) return 'done'
    return t.status || 'no-status'
  }

  const tasksByColumn = filteredTasks.reduce((acc, t) => {
    const col = getColumnForTask(t)
    if (!acc[col]) acc[col] = []
    acc[col].push(t)
    return acc
  }, {})

  const handleAddTaskToColumn = (columnId) => {
    setAddTaskColumn(columnId)
    setNewTaskTitle('')
  }

  const submitNewTask = () => {
    if (!newTaskTitle.trim() || !onAddTask) return
    onAddTask({
      projectId: projectId || 'inbox',
      title: newTaskTitle.trim(),
      status: addTaskColumn === 'no-status' ? null : addTaskColumn === 'done' ? null : addTaskColumn,
      completed: addTaskColumn === 'done',
    })
    setAddTaskColumn(null)
    setNewTaskTitle('')
  }

  const handleDragStart = (e, task) => {
    setDraggedTask(task)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', task.id)
    e.target.classList.add('opacity-50')
  }

  const handleDragEnd = (e) => {
    e.target.classList.remove('opacity-50')
    setDraggedTask(null)
    setDragOverColumn(null)
  }

  const handleDragOver = (e, columnId) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverColumn(columnId)
  }

  const handleDragLeave = (e) => {
    setDragOverColumn(null)
  }

  const handleDrop = (e, targetColumnId) => {
    e.preventDefault()
    setDragOverColumn(null)
    const taskId = e.dataTransfer.getData('text/plain')
    if (!taskId || !onUpdateTask) return
    const completed = targetColumnId === 'done'
    onUpdateTask(taskId, {
      status: targetColumnId === 'no-status' ? null : targetColumnId === 'done' ? null : targetColumnId,
      completed,
    })
  }

  return (
    <div className="flex-1 overflow-x-auto p-6">
      <div className="flex gap-4 min-w-max h-full">
        {columns.map((col) => (
          <div
            key={col.id}
            className={`w-72 shrink-0 rounded-xl ${col.color} p-3 flex flex-col transition-all ${
              dragOverColumn === col.id ? 'ring-2 ring-primary-500 ring-offset-2' : ''
            }`}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm">{col.title}</h3>
              <span className="text-xs text-gray-500">
                {(tasksByColumn[col.id] || []).length}
              </span>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto min-h-[100px]">
              {(tasksByColumn[col.id] || []).map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task)}
                  onDragEnd={handleDragEnd}
                  onClick={() => onSelectTask(task.id)}
                  className={`p-3 rounded-lg bg-white dark:bg-gray-800 shadow-sm cursor-grab active:cursor-grabbing border-l-4 transition ${
                    priorityColors[task.priority || 4]
                  } hover:shadow-md ${draggedTask?.id === task.id ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); onToggleTask(task.id); }}
                      className="shrink-0 mt-0.5"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-primary-500" />
                      ) : (
                        <Circle className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${task.completed ? 'line-through text-primary-500' : ''}`}>
                        {task.title}
                      </p>
                      {task.date && (
                        <p className="text-xs text-gray-500 mt-1">
                          {format(new Date(task.date), 'MMM d')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {addTaskColumn === col.id && (
                <div className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-primary-300" onClick={(e) => e.stopPropagation()}>
                  <input
                    autoFocus
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitNewTask()
                      if (e.key === 'Escape') setAddTaskColumn(null)
                    }}
                    placeholder="Task name"
                    className="w-full text-sm outline-none bg-transparent mb-2"
                  />
                  <div className="flex gap-1">
                    <button onClick={submitNewTask} className="px-2 py-1 text-xs bg-primary-500 text-white rounded">Add</button>
                    <button onClick={() => setAddTaskColumn(null)} className="px-2 py-1 text-xs text-gray-500">Cancel</button>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={() => handleAddTaskToColumn(col.id)}
              className="mt-2 flex items-center gap-2 py-2 text-sm text-gray-500 hover:text-primary-500 w-full"
            >
              <Plus className="w-4 h-4" />
              Add task
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
