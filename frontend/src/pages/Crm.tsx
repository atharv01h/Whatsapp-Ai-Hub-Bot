import { useEffect, useState } from 'react'
import { crmApi } from '../services/api'
import { ContactCrm } from '../types'
import { Loader2, Search, UserCheck, Tag, FileText, Star, Plus } from 'lucide-react'
import { cn } from '../lib/utils'

export default function Crm() {
  const [contacts, setContacts] = useState<ContactCrm[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingContact, setEditingContact] = useState<ContactCrm | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    load()
  }, [])

  const load = () => {
    setLoading(true)
    crmApi.getContacts()
      .then(setContacts)
      .finally(() => setLoading(false))
  }

  const handleSaveContact = async () => {
    if (!editingContact) return
    setSaving(true)
    try {
      await crmApi.updateContact(editingContact.id, editingContact)
      setEditingContact(null)
      load()
    } finally {
      setSaving(false)
    }
  }

  const filtered = contacts.filter(c =>
    (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    c.phoneNumber.includes(search) ||
    (c.tags || '').toLowerCase().includes(search.toLowerCase())
  )

  const STAGES = ['NEW_LEAD', 'CONTACTED', 'INTERESTED', 'QUALIFIED', 'PROPOSAL_SENT', 'WON', 'LOST']

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CRM System</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage leads, segment contacts, and assign sales agents</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, phone, tags..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact List */}
        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No contacts found.</p>
          ) : (
            <div className="space-y-2.5">
              {filtered.map(c => (
                <div
                  key={c.id}
                  onClick={() => setEditingContact(c)}
                  className={cn(
                    'glass rounded-xl p-4 flex items-center justify-between border cursor-pointer hover:border-primary/40 transition-all',
                    editingContact?.id === c.id ? 'border-primary/50 bg-primary/5' : 'border-border/60'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-sm text-primary">
                      {c.name ? c.name[0].toUpperCase() : '?'}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground text-sm">{c.name || c.pushName || 'Unknown'}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{c.phoneNumber}</p>
                      {c.tags && (
                        <div className="flex gap-1 mt-1.5 flex-wrap">
                          {c.tags.split(',').map(t => (
                            <span key={t} className="text-[10px] bg-muted px-2 py-0.5 rounded-full border border-border text-muted-foreground">
                              {t.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    {c.leadStage && (
                      <span className="badge badge-blue capitalize text-[10px]">
                        {c.leadStage.replace('_', ' ').toLowerCase()}
                      </span>
                    )}
                    <p className="text-[10px] text-muted-foreground mt-1">Score: <b>{c.leadScore}</b></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Editing Side panel */}
        <div className="lg:col-span-1">
          {editingContact ? (
            <div className="glass rounded-2xl p-5 space-y-4 border border-primary/20 animate-fade-in">
              <h3 className="font-bold text-foreground text-base">Edit CRM Contact</h3>

              <div className="space-y-3 text-sm">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Display Name</label>
                  <input
                    type="text"
                    value={editingContact.name || ''}
                    onChange={e => setEditingContact({ ...editingContact, name: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Lead Stage</label>
                  <select
                    value={editingContact.leadStage || 'NEW_LEAD'}
                    onChange={e => setEditingContact({ ...editingContact, leadStage: e.target.value })}
                    className="input-field"
                  >
                    {STAGES.map(s => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Lead Score</label>
                  <input
                    type="number"
                    value={editingContact.leadScore}
                    onChange={e => setEditingContact({ ...editingContact, leadScore: parseInt(e.target.value) || 0 })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Assigned Sales Agent</label>
                  <input
                    type="text"
                    value={editingContact.assignedAgent || ''}
                    onChange={e => setEditingContact({ ...editingContact, assignedAgent: e.target.value })}
                    className="input-field"
                    placeholder="e.g. Sales Rep A"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={editingContact.tags || ''}
                    onChange={e => setEditingContact({ ...editingContact, tags: e.target.value })}
                    className="input-field"
                    placeholder="e.g. warm, tech, high-intent"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Internal Notes</label>
                  <textarea
                    rows={4}
                    value={editingContact.notes || ''}
                    onChange={e => setEditingContact({ ...editingContact, notes: e.target.value })}
                    className="input-field resize-none"
                    placeholder="Enter notes about client interactions..."
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button onClick={handleSaveContact} disabled={saving} className="btn-primary flex-1 justify-center">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                  </button>
                  <button onClick={() => setEditingContact(null)} className="btn-ghost flex-1 justify-center border border-border">
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass rounded-2xl p-6 text-center text-muted-foreground flex flex-col items-center justify-center h-48">
              <UserCheck className="w-8 h-8 text-border mb-2" />
              <p className="text-xs">Select a contact to view and edit CRM details.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
