import { useEffect, useState } from 'react'
import { appointmentsApi, crmApi } from '../services/api'
import { Appointment, ContactCrm } from '../types'
import {
  Loader2, Plus, Calendar, Clock, Edit2, X,
  CheckCircle2, AlertTriangle, FileText, ChevronRight, User
} from 'lucide-react'
import { cn } from '../lib/utils'

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [contacts, setContacts] = useState<ContactCrm[]>([])
  const [loading, setLoading] = useState(true)

  // Booking Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingApp, setEditingApp] = useState<Appointment | null>(null)

  // Form Fields
  const [contactId, setContactId] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')
  const [status, setStatus] = useState<'BOOKED' | 'CANCELLED' | 'COMPLETED'>('BOOKED')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    setLoading(true)
    try {
      const [a, c] = await Promise.all([
        appointmentsApi.getAppointments(),
        crmApi.getContacts()
      ])
      setAppointments(a || [])
      setContacts(c || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreate = () => {
    setEditingApp(null)
    setContactId(contacts[0]?.id.toString() || '')
    setDate(new Date().toISOString().split('T')[0])
    setStartTime('10:00')
    setEndTime('10:30')
    setStatus('BOOKED')
    setNotes('')
    setModalOpen(true)
  }

  const handleOpenEdit = (app: Appointment) => {
    setEditingApp(app)
    setContactId(app.contact?.id.toString() || '')
    // Extract date and times
    const startObj = new Date(app.slotStart)
    const endObj = new Date(app.slotEnd)
    setDate(startObj.toISOString().split('T')[0])
    setStartTime(startObj.toTimeString().slice(0, 5))
    setEndTime(endObj.toTimeString().slice(0, 5))
    setStatus(app.status)
    setNotes(app.notes || '')
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactId || !date || !startTime || !endTime) return
    setSaving(true)

    // Build ISO start and end strings
    const slotStart = new Date(`${date}T${startTime}:00`).toISOString()
    const slotEnd = new Date(`${date}T${endTime}:00`).toISOString()

    const data = {
      contactId: parseInt(contactId),
      slotStart,
      slotEnd,
      status,
      notes
    }

    try {
      if (editingApp) {
        await appointmentsApi.updateAppointment(editingApp.id, data)
      } else {
        await appointmentsApi.createAppointment(data)
      }
      setModalOpen(false)
      load()
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async (id: number) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return
    try {
      await appointmentsApi.cancelAppointment(id)
      load()
    } catch (e) {
      console.error(e)
    }
  }

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'BOOKED': return <span className="badge bg-blue-500/10 text-blue-500">Booked</span>
      case 'CANCELLED': return <span className="badge bg-destructive/10 text-destructive">Cancelled</span>
      default: return <span className="badge bg-emerald-500/10 text-emerald-400">Completed</span>
    }
  }

  // Sort upcoming
  const upcomingAppointments = appointments
    .filter(a => new Date(a.slotStart) >= new Date() && a.status === 'BOOKED')
    .sort((a, b) => new Date(a.slotStart).getTime() - new Date(b.slotStart).getTime())

  // Sort past/all
  const allSorted = [...appointments]
    .sort((a, b) => new Date(b.slotStart).getTime() - new Date(a.slotStart).getTime())

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Appointment Booking</h1>
          <p className="text-sm text-muted-foreground mt-1">Schedule client calls, consulting slots, and confirm appointments over WhatsApp</p>
        </div>
        <button onClick={handleOpenCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          Book Slot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Upcoming Slots */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Upcoming Schedules
            </h3>

            <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
              {upcomingAppointments.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No upcoming bookings scheduled.</p>
              ) : (
                upcomingAppointments.map(app => (
                  <div key={app.id} className="p-3.5 rounded-xl bg-card border border-border/60 hover:border-primary/20 transition-all space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-foreground text-xs">{app.contact?.name || app.contact?.pushName || 'Unknown'}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{app.contact?.phoneNumber}</p>
                      </div>
                      <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                        {new Date(app.slotStart).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                      <span>
                        {new Date(app.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {' '}
                        {new Date(app.slotEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {app.notes && (
                      <p className="text-[10px] text-muted-foreground/80 bg-muted/40 p-2 rounded italic line-clamp-2">
                        "{app.notes}"
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Appointment Log */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass rounded-2xl p-5 space-y-4 border border-border/60">
            <h3 className="font-semibold text-foreground text-sm">Booking History & Log</h3>

            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : allSorted.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-10">No booking records found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground uppercase font-semibold tracking-wider text-[10px] bg-muted/30">
                      <th className="p-3">Customer</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Time Slot</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50 text-foreground">
                    {allSorted.map(app => (
                      <tr key={app.id} className="hover:bg-muted/15 transition-colors">
                        <td className="p-3 font-medium">
                          <div className="font-semibold text-foreground">{app.contact?.name || app.contact?.pushName || 'Unknown'}</div>
                          <div className="text-[10px] text-muted-foreground">{app.contact?.phoneNumber}</div>
                        </td>
                        <td className="p-3 font-semibold">{new Date(app.slotStart).toLocaleDateString()}</td>
                        <td className="p-3 text-muted-foreground flex items-center gap-1.5 mt-2">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {new Date(app.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {' '}
                            {new Date(app.slotEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                        <td className="p-3">{getStatusBadge(app.status)}</td>
                        <td className="p-3 text-right space-x-1">
                          <button
                            onClick={() => handleOpenEdit(app)}
                            className="btn-ghost p-1.5 hover:text-foreground"
                            title="Edit booking"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {app.status === 'BOOKED' && (
                            <button
                              onClick={() => handleCancel(app.id)}
                              className="btn-ghost p-1.5 hover:text-destructive hover:bg-destructive/10"
                              title="Cancel booking"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Dialog Modal */}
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
              {editingApp ? 'Reschedule Appointment' : 'Book Appointment Slot'}
            </h3>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">CRM Customer</label>
                <select
                  value={contactId}
                  onChange={e => setContactId(e.target.value)}
                  disabled={!!editingApp}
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
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={e => setEndTime(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              {editingApp && (
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Status</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as any)}
                    className="input-field"
                  >
                    <option value="BOOKED">Booked</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Booking Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="input-field resize-none font-sans"
                  placeholder="e.g. Discovery call regarding enterprise pricing..."
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1 justify-center"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Booking'}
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
