import { Share2, Settings, Printer, LogOut } from 'lucide-react'

export default function HeaderMenu({ onClose, onShare, onSettings, onPrint }) {
  return (
    <div className="absolute top-full right-0 mt-1 w-56 rounded-xl bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
      <button
        onClick={() => { onShare?.(); onClose(); }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
      >
        <Share2 className="w-4 h-4" />
        Share
      </button>
      <button
        onClick={() => { onSettings(); onClose(); }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
      >
        <Settings className="w-4 h-4" />
        Settings
      </button>
      <button
        onClick={() => { onPrint(); onClose(); }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
      >
        <Printer className="w-4 h-4" />
        Print
      </button>
    </div>
  )
}
