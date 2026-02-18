import { ChevronLeft, ChevronRight, Share2, LayoutList, LayoutGrid, MoreHorizontal } from 'lucide-react'

import HeaderMenu from './HeaderMenu'

export default function ContentHeader({
  title,
  viewMode,
  onViewModeChange,
  onShare,
  onMenuToggle,
  onMenuClose,
  menuOpen,
  onMenuSettings,
  onMenuPrint,
  onPrev,
  onNext,
}) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50">
      <div className="flex items-center gap-2">
        <button onClick={onPrev} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
          <ChevronLeft className="w-5 h-5 text-gray-500" />
        </button>
        <button onClick={onNext} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </button>
        <span className="ml-2 text-sm text-gray-500">My Projects /</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onShare}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm"
        >
          <Share2 className="w-4 h-4" />
          Share
        </button>
        <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
          <button
            onClick={() => onViewModeChange('list')}
            className={`p-2 ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            title="List view"
          >
            <LayoutList className="w-4 h-4" />
          </button>
          <button
            onClick={() => onViewModeChange('board')}
            className={`p-2 ${viewMode === 'board' ? 'bg-primary-500 text-white' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            title="Board view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
        <div className="relative">
          <button
            onClick={onMenuToggle}
            className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 ${menuOpen ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          {menuOpen && (
            <HeaderMenu
              onClose={onMenuClose}
              onShare={() => onShare?.()}
              onSettings={onMenuSettings}
              onPrint={onMenuPrint}
            />
          )}
        </div>
      </div>
    </div>
  )
}
