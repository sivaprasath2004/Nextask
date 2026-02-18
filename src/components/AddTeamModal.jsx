import { useState } from 'react'
import { X, UserPlus, Mail, Copy, Check } from 'lucide-react'

export default function AddTeamModal({ onClose, onAddMember }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('member')
  const [error, setError] = useState('')
  const [inviteSent, setInviteSent] = useState(false)
  const [inviteContent, setInviteContent] = useState('')
  const [lastInvitedEmail, setLastInvitedEmail] = useState('')
  const [copied, setCopied] = useState(false)

  const inviteSubject = 'You\'re invited to join NexTask'
  const inviteBody = `Hi,\n\nYou've been invited to join our team on NexTask - a task management app.\n\nSign up at: ${typeof window !== 'undefined' ? window.location.origin : ''}\n\nLooking forward to collaborating!`

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Enter email address')
      return
    }
    const inviteEmail = email.trim()
    setError('')
    onAddMember?.({ email: inviteEmail, role })
    setLastInvitedEmail(inviteEmail)
    const content = `Subject: ${inviteSubject}\n\nHi,\n\nYou've been invited to join our team on NexTask as ${role}.\n\n${inviteBody}`
    setInviteContent(content)
    setInviteSent(true)
    setEmail('')
  }

  const handleSendMail = (inviteEmail) => {
    const mailto = `mailto:${inviteEmail}?subject=${encodeURIComponent(inviteSubject)}&body=${encodeURIComponent(inviteBody)}`
    window.location.href = mailto
  }

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  if (inviteSent) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
        <div
          className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-800 shadow-2xl p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-primary-600">
              <Check className="w-5 h-5" />
              Invite sent!
            </h2>
            <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Copy the invite below to share on WhatsApp, Slack, or other social media:
          </p>
          <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-sm mb-4 max-h-40 overflow-auto">
            <pre className="whitespace-pre-wrap font-sans">{inviteContent}</pre>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => handleSendMail(lastInvitedEmail)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary-500 text-white hover:bg-primary-600"
            >
              <Mail className="w-4 h-4" />
              Send invite via Email
            </button>
            <button
              onClick={handleCopyInvite}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy for social media'}
            </button>
            <div className="flex gap-2">
            <button
              onClick={() => { setInviteSent(false); setInviteContent(''); setLastInvitedEmail(''); }}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Invite another
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Done
            </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary-500" />
            Add team member
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@example.com"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700/50"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-primary-500 text-white hover:bg-primary-600 font-medium"
          >
            Send invite
          </button>
          <button
            type="button"
            onClick={() => email.trim() && handleSendMail(email.trim())}
            disabled={!email.trim()}
            className="w-full py-2 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Mail className="w-4 h-4" />
            Or send via your email client
          </button>
        </form>
        <p className="mt-4 text-xs text-gray-500">
          Invite will be sent. You can also copy the invite to share on social media.
        </p>
      </div>
    </div>
  )
}
