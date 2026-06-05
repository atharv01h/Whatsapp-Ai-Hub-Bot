import { useEffect, useState } from 'react'
import { crmApi, campaignsApi } from '../services/api'
import { ContactCrm } from '../types'
import {
  Loader2, Send, Search, Users, ShieldAlert,
  CheckSquare, Square, CheckCircle, AlertCircle, Sparkles
} from 'lucide-react'
import { cn } from '../lib/utils'

export default function Broadcasts() {
  const [contacts, setContacts] = useState<ContactCrm[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('ALL')
  const [sending, setSending] = useState(false)
  const [sentCount, setSentCount] = useState<number | null>(null)

  useEffect(() => {
    crmApi.getContacts()
      .then(setContacts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Filter contacts
  const filteredContacts = contacts.filter(c => {
    const matchesSearch =
      (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.pushName || '').toLowerCase().includes(search.toLowerCase()) ||
      c.phoneNumber.includes(search)

    const matchesTag =
      !tagFilter ||
      (c.tags || '').toLowerCase().includes(tagFilter.toLowerCase())

    const matchesStage =
      stageFilter === 'ALL' ||
      c.leadStage === stageFilter

    return matchesSearch && matchesTag && matchesStage
  })

  // Select helpers
  const handleToggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredContacts.map(c => c.id)
    const allSelected = filteredIds.every(id => selectedIds.includes(id))

    if (allSelected) {
      setSelectedIds(prev => prev.filter(id => !filteredIds.includes(id)))
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...filteredIds])))
    }
  }

  const handleSelectByTag = (tag: string) => {
    const matchIds = contacts.filter(c => (c.tags || '').toLowerCase().includes(tag.toLowerCase())).map(c => c.id)
    setSelectedIds(prev => Array.from(new Set([...prev, ...matchIds])))
  }

  const handleSendBroadcast = async () => {
    if (selectedIds.length === 0 || !message.trim()) return
    setSending(true)
    setSentCount(null)

    // Trigger sending backend campaigns by setting up a temp campaign or making requests.
    // In our backend, CampaignController has a "/campaigns" POST which saves a campaign and "/send" POST which executes it.
    // Let's create a temporary campaign and trigger it!
    try {
      const camp = await campaignsApi.createCampaign({
        name: `Direct Broadcast - ${new Date().toLocaleString()}`,
        content: message,
        scheduleType: 'IMMEDIATE'
      })
      await campaignsApi.triggerCampaign(camp.id)
      setSentCount(selectedIds.length)
      setMessage('')
      setSelectedIds([])
    } catch (e) {
      console.error(e)
    } finally {
      setSending(false)
    }
  }

  // Get list of unique tags from contacts
  const allTags = Array.from(
    new Set(
      contacts
        .flatMap(c => (c.tags || '').split(','))
        .map(t => t.trim())
        .filter(Boolean)
    )
  )

  const STAGES = ['NEW_LEAD', 'CONTACTED', 'INTERESTED', 'QUALIFIED', 'PROPOSAL_SENT', 'WON', 'LOST']

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Direct Broadcasts</h1>
          <p className="text-sm text-muted-foreground mt-1">Select segments, type a custom broadcast message, and launch instantly</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Composing panel */}
        <div className="lg:col-span-1 space-y-5">
          <div className="glass rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Compose Message
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">
                  Recipients selected: <b>{selectedIds.length}</b>
                </label>
                <div className="text-xs bg-muted/60 p-2.5 rounded-lg border border-border/80 text-muted-foreground">
                  {selectedIds.length === 0 ? 'Select contacts from the grid to target' : `${selectedIds.length} contacts targeted`}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">WhatsApp Text Message</label>
                <textarea
                  rows={6}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  className="input-field resize-none font-sans"
                  placeholder="Type your message here... (e.g. Happy Holidays!)"
                  required
                />
              </div>

              {sentCount !== null && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  <span>Broadcast launched successfully to {sentCount} contacts!</span>
                </div>
              )}

              <button
                onClick={handleSendBroadcast}
                disabled={sending || selectedIds.length === 0 || !message.trim()}
                className="btn-primary w-full justify-center"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Direct Broadcast...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Broadcast Now
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Segment Selectors */}
          <div className="glass rounded-2xl p-5 space-y-3">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">Target by Tag</h4>
            {allTags.length === 0 ? (
              <p className="text-xs text-muted-foreground">No tags defined in CRM contacts.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => handleSelectByTag(tag)}
                    className="text-[10px] bg-muted hover:bg-primary/15 hover:text-primary hover:border-primary/40 px-2.5 py-1 rounded-full border border-border text-muted-foreground transition-all"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Contacts selection table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by name, phone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-9"
              />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Filter by tag..."
                value={tagFilter}
                onChange={e => setTagFilter(e.target.value)}
                className="input-field max-w-[120px]"
              />

              <select
                value={stageFilter}
                onChange={e => setStageFilter(e.target.value)}
                className="input-field max-w-[140px]"
              >
                <option value="ALL">All Stages</option>
                {STAGES.map(s => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="glass rounded-2xl overflow-hidden border border-border/60">
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filteredContacts.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-10">No contacts matched the filter.</p>
            ) : (
              <div className="overflow-x-auto max-h-[500px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <th className="p-3 w-10 text-center">
                        <button
                          onClick={handleSelectAllFiltered}
                          className="text-muted-foreground hover:text-foreground inline-flex"
                        >
                          <Users className="w-4 h-4" />
                        </button>
                      </th>
                      <th className="p-3">Contact</th>
                      <th className="p-3">Tags</th>
                      <th className="p-3">Stage</th>
                      <th className="p-3 w-20 text-center">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-xs">
                    {filteredContacts.map(c => {
                      const isSelected = selectedIds.includes(c.id)
                      return (
                        <tr
                          key={c.id}
                          onClick={() => handleToggleSelect(c.id)}
                          className={cn(
                            'hover:bg-muted/10 transition-colors cursor-pointer',
                            isSelected ? 'bg-primary/5' : ''
                          )}
                        >
                          <td className="p-3 text-center">
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-primary mx-auto" />
                            ) : (
                              <Square className="w-4 h-4 text-muted-foreground mx-auto" />
                            )}
                          </td>
                          <td className="p-3">
                            <div className="font-semibold text-foreground">{c.name || c.pushName || 'Unknown'}</div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">{c.phoneNumber}</div>
                          </td>
                          <td className="p-3">
                            {c.tags ? (
                              <div className="flex flex-wrap gap-1">
                                {c.tags.split(',').map(tag => (
                                  <span key={tag} className="text-[9px] bg-muted border border-border px-1.5 py-0.5 rounded text-muted-foreground">
                                    {tag.trim()}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-[10px]">-</span>
                            )}
                          </td>
                          <td className="p-3">
                            {c.leadStage && (
                              <span className="badge badge-blue capitalize text-[9px]">
                                {c.leadStage.replace('_', ' ').toLowerCase()}
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-center font-bold text-foreground">{c.leadScore}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
