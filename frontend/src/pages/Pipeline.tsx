import { useEffect, useState } from 'react'
import { crmApi } from '../services/api'
import { ContactCrm } from '../types'
import { Loader2, Kanban, RefreshCw } from 'lucide-react'
import { cn } from '../lib/utils'

export default function Pipeline() {
  const [contacts, setContacts] = useState<ContactCrm[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
  }, [])

  const load = () => {
    setLoading(true)
    crmApi.getContacts()
      .then(setContacts)
      .finally(() => setLoading(false))
  }

  const handleStageChange = async (id: number, newStage: string) => {
    try {
      await crmApi.updateLeadStage(id, newStage)
      setContacts(prev =>
        prev.map(c => (c.id === id ? { ...c, leadStage: newStage } : c))
      )
    } catch (e) {
      console.error(e)
    }
  }

  const STAGES = [
    { id: 'NEW_LEAD', label: 'New Lead', color: 'border-blue-500/20 bg-blue-500/5 text-blue-500' },
    { id: 'CONTACTED', label: 'Contacted', color: 'border-yellow-500/20 bg-yellow-500/5 text-yellow-500' },
    { id: 'INTERESTED', label: 'Interested', color: 'border-violet-500/20 bg-violet-500/5 text-violet-500' },
    { id: 'QUALIFIED', label: 'Qualified', color: 'border-pink-500/20 bg-pink-500/5 text-pink-500' },
    { id: 'PROPOSAL_SENT', label: 'Proposal Sent', color: 'border-orange-500/20 bg-orange-500/5 text-orange-500' },
    { id: 'WON', label: 'Won', color: 'border-success/20 bg-success/5 text-success' },
    { id: 'LOST', label: 'Lost', color: 'border-destructive/20 bg-destructive/5 text-destructive' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="page-header">
        <div className="flex items-center gap-2">
          <Kanban className="w-5 h-5 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Sales Pipeline</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Track deal progress and move contacts through pipeline stages</p>
          </div>
        </div>
        <button onClick={load} className="btn-secondary text-xs">
          <RefreshCw className="w-3 h-3" />
          Refresh Board
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 scrollable">
        {STAGES.map(stage => {
          const stageContacts = contacts.filter(c => (c.leadStage || 'NEW_LEAD') === stage.id)
          return (
            <div key={stage.id} className="flex-shrink-0 w-72 bg-card border border-border/80 rounded-2xl flex flex-col max-h-[600px] shadow-sm">
              {/* Stage Header */}
              <div className={cn('p-4 border-b border-border/60 rounded-t-2xl flex items-center justify-between', stage.color)}>
                <span className="font-semibold text-xs uppercase tracking-wider">{stage.label}</span>
                <span className="text-[11px] font-bold bg-card px-2 py-0.5 rounded-full shadow-sm">
                  {stageContacts.length}
                </span>
              </div>

              {/* Stage Contacts */}
              <div className="p-3 space-y-2 overflow-y-auto flex-1">
                {stageContacts.map(c => (
                  <div key={c.id} className="p-3 bg-card border border-border/60 hover:border-primary/40 rounded-xl space-y-2.5 transition-all shadow-sm">
                    <div>
                      <h4 className="font-bold text-foreground text-xs truncate">{c.name || c.pushName || 'Unknown'}</h4>
                      <p className="text-[10px] text-muted-foreground truncate">{c.phoneNumber}</p>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[9px] bg-muted border border-border px-1.5 py-0.5 rounded-md text-muted-foreground">
                        Score: {c.leadScore}
                      </span>

                      {/* Dropdown to move stages */}
                      <select
                        value={c.leadStage || 'NEW_LEAD'}
                        onChange={e => handleStageChange(c.id, e.target.value)}
                        className="text-[10px] bg-muted border border-border rounded px-1 text-foreground focus:outline-none"
                      >
                        {STAGES.map(s => (
                          <option key={s.id} value={s.id}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}

                {stageContacts.length === 0 && (
                  <div className="text-center text-muted-foreground text-[10px] py-10 border border-dashed border-border/60 rounded-xl">
                    No leads in stage
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
