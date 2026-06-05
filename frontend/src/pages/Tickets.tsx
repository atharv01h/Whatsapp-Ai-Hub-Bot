import { useEffect, useState } from 'react'
import { ticketsApi, crmApi } from '../services/api'
import { SupportTicket, ContactCrm } from '../types'
import {
  Loader2, Plus, Search, Trash2, Edit2, CheckCircle2,
  Clock, AlertTriangle, AlertCircle, X, ShieldAlert
} from 'lucide-react'
import { cn } from '../lib/utils'

export default function Tickets() {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [contacts, setContacts] = useState<ContactCrm[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL')

  // Modal State for Create/Edit
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState<SupportTicket | null>(null)
  const [saving, setSaving] = useState(false)

  // Form Fields
  const [contactId, setContactId] = useState<string>('')
  const [subject, setSubject] = useState('')
  const [status, setStatus] = useState<string>('OPEN')
  const [priority, setPriority] = useState<string>('MEDIUM')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [t, c] = await Promise.all([
        ticketsApi.getTickets(),
        crmApi.getContacts()
      ])
      setTickets(t || [])
      setContacts(c || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreate = () => {
    setEditingTicket(null)
    setContactId(contacts[0]?.id.toString() || '')
    setSubject('')
    setStatus('OPEN')
    setPriority('MEDIUM')
    setModalOpen(true)
  }

  const handleOpenEdit = (t: SupportTicket) => {
    setEditingTicket(t)
    setContactId(t.contact?.id.toString() || '')
    setSubject(t.subject)
    setStatus(t.status)
    setPriority(t.priority)
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !contactId) return
    setSaving(true)

    const data = {
      contactId: parseInt(contactId),
      subject,
      status,
      priority
    }

    try {
      if (editingTicket) {
        await ticketsApi.updateTicket(editingTicket.id, data)
      } else {
        await ticketsApi.createTicket(data)
      }
      setModalOpen(false)
      loadData()
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return
    try {
      await ticketsApi.deleteTicket(id)
      loadData()
    } catch (e) {
      console.error(e)
    }
  }

  // Filter tickets
  const filtered = tickets.filter(t => {
    const matchesSearch =
      t.ticketNumber.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      (t.contact?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.contact?.phoneNumber || '').includes(search)

    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })

  // Counters for Quick Metrics
  const countByStatus = (s: string) => tickets.filter(t => t.status === s).length
  const totalOpen = countByStatus('OPEN') + countByStatus('IN_PROGRESS') + countByStatus('PENDING')

  const statusBadges = {
    OPEN: <span className="badge bg-blue-500/10 text-blue-500">Open</span>,
    PENDING: <span className="badge bg-yellow-500/10 text-yellow-500">Pending</span>,
    IN_PROGRESS: <span className="badge bg-violet-500/10 text-violet-500">In Progress</span>,
    RESOLVED: <span className="badge bg-emerald-500/10 text-emerald-500">Resolved</span>,
    CLOSED: <span className="badge bg-muted text-muted-foreground">Closed</span>
  }[statusFilter] // Placeholder mapping indicator

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'OPEN': return <span className="badge bg-blue-500/10 text-blue-500 font-semibold">Open</span>
      case 'PENDING': return <span className="badge bg-yellow-500/10 text-yellow-500 font-semibold">Pending</span>
      case 'IN_PROGRESS': return <span className="badge bg-violet-500/10 text-violet-500 font-semibold">In Progress</span>
      case 'RESOLVED': return <span className="badge bg-emerald-500/10 text-emerald-500 font-semibold">Resolved</span>
      default: return <span className="badge bg-muted text-muted-foreground font-semibold">Closed</span>
    }
  }

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'LOW': return <span className="badge bg-muted text-muted-foreground text-[10px]">Low</span>
      case 'MEDIUM': return <span className="badge bg-blue-500/10 text-blue-400 text-[10px]">Medium</span>
      case 'HIGH': return <span className="badge bg-orange-500/10 text-orange-400 text-[10px]">High</span>
      default: return <span className="badge bg-destructive/10 text-destructive text-[10px]">Urgent</span>
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-sm text-muted-foreground mt-1">Convert chats to tickets, track client issues, and manage SLA priorities</p>
        </div>
        <button onClick={handleOpenCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Ticket
        </button>
      </div>

      {/* SLA Metric Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="metric-card">
          <p className="text-xs text-muted-foreground">Active Tickets</p>
          <p className="text-2xl font-bold text-foreground mt-1">{totalOpen}</p>
        </div>
        <div className="metric-card">
          <p className="text-xs text-muted-foreground">Open</p>
          <p className="text-2xl font-bold text-blue-400 mt-1">{countByStatus('OPEN')}</p>
        </div>
        <div className="metric-card">
          <p className="text-xs text-muted-foreground">In Progress</p>
          <p className="text-2xl font-bold text-violet-400 mt-1">{countByStatus('IN_PROGRESS')}</p>
        </div>
        <div className="metric-card">
          <p className="text-xs text-muted-foreground">Resolved / Closed</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {countByStatus('RESOLVED') + countByStatus('CLOSED')}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tickets by number, subject, name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="input-field min-w-[140px]"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
            className="input-field min-w-[140px]"
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className="glass rounded-2xl overflow-hidden border border-border/60">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground space-y-2">
            <CheckCircle2 className="w-8 h-8 text-muted/60 mx-auto" />
            <p className="text-sm">No tickets match the active filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="p-4 w-28">Ticket #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4 w-32">Status</th>
                  <th className="p-4 w-32">Priority</th>
                  <th className="p-4 w-36">Created At</th>
                  <th className="p-4 w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                {filtered.map(t => (
                  <tr key={t.id} className="hover:bg-muted/20 transition-colors">
                    <td className="p-4 font-mono font-bold text-foreground">{t.ticketNumber}</td>
                    <td className="p-4">
                      <div className="font-semibold text-foreground">{t.contact?.name || t.contact?.pushName || 'Unknown'}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{t.contact?.phoneNumber}</div>
                    </td>
                    <td className="p-4 text-foreground font-medium">{t.subject}</td>
                    <td className="p-4">{getStatusBadge(t.status)}</td>
                    <td className="p-4">{getPriorityBadge(t.priority)}</td>
                    <td className="p-4 text-muted-foreground">
                      {t.createdAt ? new Date(t.createdAt).toLocaleString() : 'N/A'}
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(t)}
                        className="btn-ghost p-1.5 hover:text-foreground"
                        title="Edit ticket"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="btn-ghost p-1.5 hover:text-destructive hover:bg-destructive/10"
                        title="Delete ticket"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass w-full max-w-md rounded-2xl border border-primary/20 shadow-2xl p-6 relative animate-fade-in text-sm space-y-4">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-foreground text-base">
              {editingTicket ? 'Edit Support Ticket' : 'Create New Ticket'}
            </h3>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">CRM Customer</label>
                <select
                  value={contactId}
                  onChange={e => setContactId(e.target.value)}
                  disabled={!!editingTicket}
                  className="input-field disabled:opacity-50"
                  required
                >
                  <option value="" disabled>Select a customer...</option>
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name || c.pushName || c.phoneNumber} ({c.phoneNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Subject / Issue Description</label>
                <input
                  type="text"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Can't complete check out payment"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Status</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    className="input-field"
                  >
                    <option value="OPEN">Open</option>
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                    className="input-field"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1 justify-center"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Ticket'}
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-ghost flex-1 justify-center border border-border"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
