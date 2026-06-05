import { useEffect, useState } from 'react'
import { crmApi } from '../services/api'
import { ContactCrm } from '../types'
import { Users, TrendingUp, DollarSign, Award, Loader2, ArrowRight } from 'lucide-react'

export default function Leads() {
  const [contacts, setContacts] = useState<ContactCrm[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    crmApi.getContacts()
      .then(setContacts)
      .finally(() => setLoading(false))
  }, [])

  const totalLeads = contacts.length
  const wonLeads = contacts.filter(c => c.leadStage === 'WON').length
  const qualifiedLeads = contacts.filter(c => c.leadStage === 'QUALIFIED').length
  const pipelineValue = contacts.reduce((acc, c) => acc + (c.leadScore * 100), 0) // simulated value

  const metricCards = [
    { label: 'Total CRM Contacts', value: totalLeads, icon: Users, bg: 'bg-blue-500/10', color: 'text-blue-400' },
    { label: 'Qualified Leads', value: qualifiedLeads, icon: TrendingUp, bg: 'bg-yellow-500/10', color: 'text-yellow-400' },
    { label: 'Won Customers', value: wonLeads, icon: Award, bg: 'bg-emerald-500/10', color: 'text-emerald-400' },
    { label: 'Est. Pipeline Value', value: `$${pipelineValue}`, icon: DollarSign, bg: 'bg-violet-500/10', color: 'text-violet-400' },
  ]

  // Sort by lead score
  const topLeads = [...contacts]
    .sort((a, b) => b.leadScore - a.leadScore)
    .slice(0, 5)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Leads Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">Lead metrics, scoring summaries, and hot opportunities</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {metricCards.map(c => (
          <div key={c.label} className="metric-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">{c.label}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${c.bg}`}>
                <c.icon className={`w-4 h-4 ${c.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Hot Leads (High score) */}
      <div className="glass rounded-2xl p-5 space-y-4">
        <h3 className="font-semibold text-foreground text-sm">Top Hot Leads (Highest Scoring)</h3>
        <div className="space-y-2">
          {topLeads.map(lead => (
            <div key={lead.id} className="flex items-center justify-between p-3.5 rounded-xl bg-card border border-border/60">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-xs text-primary">
                  {lead.name ? lead.name[0].toUpperCase() : '?'}
                </div>
                <div>
                  <h4 className="font-semibold text-foreground text-xs">{lead.name || lead.pushName || 'Unknown'}</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{lead.phoneNumber}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="badge badge-yellow text-[10px]">Score: {lead.leadScore}</span>
                <span className="badge badge-gray capitalize text-[10px]">{lead.leadStage?.replace('_', ' ').toLowerCase()}</span>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
            </div>
          ))}
          {topLeads.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-5">No leads in CRM yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
