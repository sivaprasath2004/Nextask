import { useState, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TaskList from '../components/TaskList'
import TaskDetail from '../components/TaskDetail'
import Settings from '../components/Settings'
import SearchModal from '../components/SearchModal'
import ContentHeader from '../components/ContentHeader'
import HeaderMenu from '../components/HeaderMenu'
import AddTeamModal from '../components/AddTeamModal'
import CalendarView from '../components/CalendarView'
import FiltersView from '../components/FiltersView'
import BoardView from '../components/BoardView'
import { useStorage } from '../contexts/StorageContext'

export default function Main() {
  const { pathname } = useLocation()
  const projectMatch = pathname.match(/^\/project\/([^/]+)/)
  const projectId = projectMatch ? projectMatch[1] : null
  const { data, addTask, addTeamMember } = useStorage()
  const [selectedTaskId, setSelectedTaskId] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [addTeamOpen, setAddTeamOpen] = useState(false)
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false)
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('nextask-view-mode') || 'list')

  const setViewModeAndSave = useCallback((mode) => {
    setViewMode(mode)
    localStorage.setItem('nextask-view-mode', mode)
  }, [])

  const view = pathname === '/' ? 'inbox' : pathname.startsWith('/project/') ? 'project' : pathname.slice(1)
  const proj = data.projects?.find((p) => p.id === (projectId || 'inbox'))
  const currentProject = proj || {
    id: projectId || view || 'inbox',
    name: projectId ? data.projects?.find(p => p.id === projectId)?.name || projectId : (view === 'today' ? 'Today' : view === 'upcoming' ? 'Upcoming' : view === 'completed' ? 'Completed' : view === 'calendar' ? 'Calendar' : view === 'filters' ? 'Filters & Labels' : 'Inbox'),
  }

  const tasks = data.tasks || []
  const projects = data.projects || []

  const handlePrint = () => window.print()

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <Sidebar
        projects={projects}
        tasks={tasks}
        settings={data.settings || {}}
        onOpenSettings={() => setSettingsOpen(true)}
        onSearchOpen={() => setSearchOpen(true)}
        onAddTeam={() => setAddTeamOpen(true)}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        <ContentHeader
          title={currentProject?.name}
          viewMode={viewMode}
          onViewModeChange={setViewModeAndSave}
          onShare={() => {}}
          onMenuOpen={() => setHeaderMenuOpen((o) => !o)}
        />

        {headerMenuOpen && (
          <div className="relative">
            <HeaderMenu
              onClose={() => setHeaderMenuOpen(false)}
              onShare={() => {}}
              onSettings={() => { setSettingsOpen(true); setHeaderMenuOpen(false); }}
              onPrint={handlePrint}
            />
          </div>
        )}

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
            {view === 'calendar' ? (
              <CalendarView
                tasks={tasks}
                onSelectTask={setSelectedTaskId}
              />
            ) : view === 'filters' ? (
              <FiltersView
                tasks={tasks}
                projects={projects}
                onSelectTask={setSelectedTaskId}
                onToggleTask={(id) => {
                  const { toggleTask } = useStorage()
                  toggleTask(id)
                }}
              />
            ) : viewMode === 'board' ? (
              <BoardView
                tasks={tasks}
                projectId={projectId}
                view={view}
                onSelectTask={setSelectedTaskId}
                onToggleTask={(id) => {
                  const t = tasks.find((x) => x.id === id)
                  if (t) {
                    const { toggleTask } = useStorage()
                    toggleTask(id)
                  }
                }}
                onAddTask={addTask}
              />
            ) : (
              <TaskList
                project={currentProject}
                view={view}
                projectId={projectId}
                tasks={tasks}
                settings={data.settings || {}}
                onSelectTask={setSelectedTaskId}
                selectedTaskId={selectedTaskId}
              />
            )}
          </div>

          {selectedTaskId && (
            <TaskDetail
              task={tasks.find((t) => t.id === selectedTaskId)}
              projects={projects}
              onClose={() => setSelectedTaskId(null)}
            />
          )}
        </div>
      </main>

      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
      {searchOpen && (
        <SearchModal
          tasks={tasks}
          projects={projects}
          onClose={() => setSearchOpen(false)}
          onSelectTask={setSelectedTaskId}
        />
      )}
      {addTeamOpen && (
        <AddTeamModal
          onClose={() => setAddTeamOpen(false)}
          onAddMember={(m) => { addTeamMember(m); setAddTeamOpen(false); }}
        />
      )}
    </div>
  )
}
