import { useEffect, useState } from 'react'
import { campaignsApi } from '../services/api'
import { BroadcastCampaign } from '../types'
import {
  Loader2, Plus, Play, Trash2, Calendar, Clock,
  CheckCircle, RefreshCw, Send, Users, Eye, MessageSquare, X
} from 'lucide-react'
import { cn } from '../lib/utils'

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<BroadcastCampaign[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  // Form Fields
  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  const [scheduleType, setScheduleType] = useState<'IMMEDIATE' | 'SCHEDULED' | 'RECURRING'>('IMMEDIATE')
  const [scheduledTime, setScheduledTime] = useState('')

  useEffect(() => {
    load()
  }, [])

  const load = () => {
    setLoading(true)
    campaignsApi.getCampaigns()
      .then(setCampaigns)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  const handleOpenCreate = () => {
    setName('')
    setContent('')
    setScheduleType('IMMEDIATE')
    setScheduledTime('')
    setModalOpen(true)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !content.trim()) return
    setSaving(true)

    const data = {
      name,
      content,
      scheduleType,
      scheduledTime: scheduleType !== 'IMMEDIATE' ? scheduledTime : null
    }

    try {
      await campaignsApi.createCampaign(data)
      setModalOpen(false)
      load()
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const handleTrigger = async (id: number) => {
    try {
      await campaignsApi.triggerCampaign(id)
      load()
    } catch (e) {
      console.error(e)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return
    try {
      await campaignsApi.deleteCampaign(id)
      load()
    } catch (e) {
      console.error(e)
    }
  }

  // Metrics
  const totalSent = campaigns.reduce((acc, c) => acc + c.deliveredCount, 0)
  const totalRead = campaigns.reduce((acc, c) => acc + c.readCount, 0)
  const totalReplies = campaigns.reduce((acc, c) => acc + c.repliedCount, 0)
  const avgReadRate = totalSent > 0 ? (totalRead / totalSent) * 100 : 0
  const avgReplyRate = totalSent > 0 ? (totalReplies / totalSent) * 100 : 0

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT': return <span className="badge bg-muted text-muted-foreground">Draft</span>
      case 'SENDING': return <span className="badge bg-blue-500/10 text-blue-400 animate-pulse">Sending</span>
      case 'COMPLETED': return <span className="badge bg-emerald-500/10 text-emerald-400">Completed</span>
      default: return <span className="badge bg-destructive/10 text-destructive">Failed</span>
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Marketing Campaigns</h1>
          <p className="text-sm text-muted-foreground mt-1">Design and broadcast rich templates, schedule messages, and analyze responses</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn-secondary">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button onClick={handleOpenCreate} className="btn-primary">
            <Plus className="w-4 h-4" />
            Create Campaign
          </button>
        </div>
      </div>

      {/* Analytics widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="metric-card">
          <div className="flex items-center justify-between mb-1.5 text-xs text-muted-foreground">
            <span>Delivered Broadcasts</span>
            <Send className="w-3.5 h-3.5 text-primary" />
          </div>
          <p className="text-2xl font-bold text-foreground">{totalSent}</p>
        </div>
        <div className="metric-card">
          <div className="flex items-center justify-between mb-1.5 text-xs text-muted-foreground">
            <span>Read Rate</span>
            <Eye className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-foreground">{avgReadRate.toFixed(1)}%</p>
          <p className="text-[10px] text-muted-foreground mt-1">Total reads: {totalRead}</p>
        </div>
        <div className="metric-card">
          <div className="flex items-center justify-between mb-1.5 text-xs text-muted-foreground">
            <span>Reply Rate</span>
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-foreground">{avgReplyRate.toFixed(1)}%</p>
          <p className="text-[10px] text-muted-foreground mt-1">Total replies: {totalReplies}</p>
        </div>
        <div className="metric-card">
          <div className="flex items-center justify-between mb-1.5 text-xs text-muted-foreground">
            <span>Active Campaigns</span>
            <Users className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <p className="text-2xl font-bold text-foreground">
            {campaigns.filter(c => c.status === 'SENDING' || c.status === 'DRAFT').length}
          </p>
        </div>
      </div>

      {/* Campaign Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="col-span-2 glass rounded-2xl p-16 text-center text-muted-foreground space-y-3">
            <Send className="w-10 h-10 text-muted/50 mx-auto" />
            <p className="text-sm">No campaigns found. Compose your first message above.</p>
          </div>
        ) : (
          campaigns.map(c => (
            <div key={c.id} className="glass rounded-2xl p-5 border border-border/60 flex flex-col justify-between space-y-4 hover:border-primary/20 transition-all">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-foreground text-sm">{c.name}</h3>
                    <p className="text-[10px] text-muted-foreground">Created {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  {getStatusBadge(c.status)}
                </div>

                <div className="bg-muted/40 p-3 rounded-lg border border-border/50 text-xs text-foreground font-sans line-clamp-3 leading-relaxed whitespace-pre-wrap">
                  {c.content}
                </div>
              </div>

              {/* Stats & Controls */}
              <div className="border-t border-border/50 pt-3 flex items-center justify-between">
                <div className="flex gap-4 text-[10px] text-muted-foreground">
                  <div>
                    <span className="block font-bold text-foreground">{c.deliveredCount}</span>
                    <span>Delivered</span>
                  </div>
                  <div>
                    <span className="block font-bold text-foreground">
                      {c.deliveredCount > 0 ? ((c.readCount / c.deliveredCount) * 100).toFixed(0) : 0}%
                    </span>
                    <span>Read</span>
                  </div>
                  <div>
                    <span className="block font-bold text-foreground">
                      {c.deliveredCount > 0 ? ((c.repliedCount / c.deliveredCount) * 100).toFixed(0) : 0}%
                    </span>
                    <span>Replied</span>
                  </div>
                </div>

                <div className="flex gap-1">
                  {c.status === 'DRAFT' && (
                    <button
                      onClick={() => handleTrigger(c.id)}
                      className="btn-primary py-1 px-2.5 text-xs gap-1.5"
                      title="Send campaign now"
                    >
                      <Play className="w-3 h-3 fill-white" />
                      Send
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="btn-ghost p-1.5 hover:text-destructive hover:bg-destructive/10"
                    title="Delete campaign"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Compose Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass w-full max-w-lg rounded-2xl border border-primary/20 shadow-2xl p-6 relative animate-fade-in text-sm space-y-4">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-foreground text-base">Compose Broadcast Campaign</h3>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Campaign Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Summer Discount Promo"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Message Content (WhatsApp Text)</label>
                <textarea
                  rows={5}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="input-field resize-none font-sans"
                  placeholder="Hello {{contact_name}}, check out our new services..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Schedule Type</label>
                  <select
                    value={scheduleType}
                    onChange={e => setScheduleType(e.target.value as any)}
                    className="input-field"
                  >
                    <option value="IMMEDIATE">Immediate</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="RECURRING">Recurring</option>
                  </select>
                </div>

                {scheduleType !== 'IMMEDIATE' && (
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-1">Execution Time</label>
                    <input
                      type="datetime-local"
                      value={scheduledTime}
                      onChange={e => setScheduledTime(e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1 justify-center"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Campaign'}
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
