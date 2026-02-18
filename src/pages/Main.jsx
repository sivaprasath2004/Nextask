import { useState, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TaskList from '../components/TaskList'
import TaskDetail from '../components/TaskDetail'
import Settings from '../components/Settings'
import SearchModal from '../components/SearchModal'
import ContentHeader from '../components/ContentHeader'
import AddTeamModal from '../components/AddTeamModal'
import ShareModal from '../components/ShareModal'
import AddProjectModal from '../components/AddProjectModal'
import AddTaskModal from '../components/AddTaskModal'
import CalendarView from '../components/CalendarView'
import FiltersView from '../components/FiltersView'
import BoardView from '../components/BoardView'
import { useStorage } from '../contexts/StorageContext'

export default function Main() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const projectMatch = pathname.match(/^\/project\/([^/]+)/)
  const projectId = projectMatch ? projectMatch[1] : null
  const { data, addTask, addProject, addTeamMember, toggleTask, updateTask } = useStorage()
  const [selectedTaskId, setSelectedTaskId] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [addTeamOpen, setAddTeamOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [addProjectOpen, setAddProjectOpen] = useState(false)
  const [addTaskModalOpen, setAddTaskModalOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem('nextask-sidebar-collapsed') === 'true')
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
        onAddTaskClick={() => setAddTaskModalOpen(true)}
        onAddProjectClick={() => setAddProjectOpen(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => {
          const next = !sidebarCollapsed
          setSidebarCollapsed(next)
          localStorage.setItem('nextask-sidebar-collapsed', next)
        }}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        <ContentHeader
          title={currentProject?.name}
          viewMode={viewMode}
          onViewModeChange={setViewModeAndSave}
          onShare={() => setShareOpen(true)}
          onPrev={() => navigate(-1)}
          onNext={() => navigate(1)}
          onMenuToggle={() => setHeaderMenuOpen((o) => !o)}
          onMenuClose={() => setHeaderMenuOpen(false)}
          menuOpen={headerMenuOpen}
          onMenuSettings={() => { setSettingsOpen(true); setHeaderMenuOpen(false); }}
          onMenuPrint={handlePrint}
        />

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
            {view === 'calendar' ? (
              <CalendarView
                tasks={tasks}
                onSelectTask={setSelectedTaskId}
                daysOff={data.settings?.daysOff ?? [0, 6]}
              />
            ) : view === 'filters' ? (
              <FiltersView
                tasks={tasks}
                projects={projects}
                onSelectTask={setSelectedTaskId}
                onToggleTask={toggleTask}
              />
            ) : viewMode === 'board' ? (
              <BoardView
                tasks={tasks}
                projectId={projectId}
                view={view}
                onSelectTask={setSelectedTaskId}
                onToggleTask={toggleTask}
                onAddTask={addTask}
                onUpdateTask={updateTask}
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
                onOpenAddTask={() => setAddTaskModalOpen(true)}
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

      {settingsOpen && (
        <Settings
          onClose={() => setSettingsOpen(false)}
          onAddTeam={() => { setSettingsOpen(false); setAddTeamOpen(true); }}
        />
      )}
      {searchOpen && (
        <SearchModal
          tasks={tasks}
          projects={projects}
          onClose={() => setSearchOpen(false)}
          onSelectTask={setSelectedTaskId}
        />
      )}
      {shareOpen && (
        <ShareModal
          onClose={() => setShareOpen(false)}
          projectName={currentProject?.name}
        />
      )}
      {addProjectOpen && (
        <AddProjectModal
          onClose={() => setAddProjectOpen(false)}
          onAdd={(p) => {
            const created = addProject(p)
            navigate(`/project/${created.id}`)
            setAddProjectOpen(false)
          }}
        />
      )}
      {addTaskModalOpen && (
        <AddTaskModal
          onClose={() => setAddTaskModalOpen(false)}
          onAdd={(t) => {
            addTask(t)
            setAddTaskModalOpen(false)
          }}
          projectId={projectId}
          projectName={currentProject?.name}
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
