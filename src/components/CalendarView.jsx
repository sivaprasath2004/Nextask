import { useState } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function CalendarView({ tasks, onSelectTask, onSelectDate, daysOff = [0, 6] }) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const tasksByDate = tasks.reduce((acc, t) => {
    if (!t.date) return acc
    const key = format(new Date(t.date), 'yyyy-MM-dd')
    if (!acc[key]) acc[key] = []
    acc[key].push(t)
    return acc
  }, {})

  const firstDayOfMonth = monthStart.getDay()
  const padding = (firstDayOfMonth + 6) % 7

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold">{format(currentMonth, 'MMMM yyyy')}</h2>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      <div className="flex-1 overflow-auto p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d} className="text-center text-xs font-medium text-gray-500 py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: padding }).map((_, i) => (
            <div key={`pad-${i}`} className="aspect-square" />
          ))}
          {days.map((day) => {
            const key = format(day, 'yyyy-MM-dd')
            const dayTasks = tasksByDate[key] || []
            const hasTasks = dayTasks.length > 0
            const isToday = isSameDay(day, new Date())
            const dayOfWeek = day.getDay()
            const isHoliday = daysOff.includes(dayOfWeek)
            return (
              <div
                key={key}
                onClick={() => onSelectDate?.(day)}
                className={`aspect-square p-1 rounded-lg cursor-pointer transition ${
                  isToday ? 'bg-primary-100 dark:bg-primary-900/30' : ''
                } ${isHoliday ? 'bg-rose-50/50 dark:bg-rose-900/10' : ''} ${hasTasks ? 'hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
              >
                <span className={`text-sm ${isSameMonth(day, currentMonth) ? '' : 'text-gray-400'} ${isHoliday ? 'text-rose-600 dark:text-rose-400' : ''}`}>
                  {format(day, 'd')}
                </span>
                {hasTasks && (
                  <div className="mt-0.5 space-y-0.5">
                    {dayTasks.slice(0, 3).map((t) => (
                      <div
                        key={t.id}
                        onClick={(e) => { e.stopPropagation(); onSelectTask?.(t.id); }}
                        className={`text-xs truncate px-1 py-0.5 rounded ${
                          t.completed ? 'bg-primary-200/50 dark:bg-primary-800/50 line-through text-primary-600' : 'bg-primary-100 dark:bg-primary-900/30'
                        }`}
                      >
                        {t.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="text-xs text-gray-500">+{dayTasks.length - 3}</div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
