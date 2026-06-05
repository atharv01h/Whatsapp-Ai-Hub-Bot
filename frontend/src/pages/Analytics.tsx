import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'
import { formatNumber } from '../lib/utils'
import {
  MessageSquare, Bot, Zap, Clock, TrendingUp, BarChart3, RefreshCw
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts'

export default function Analytics() {
  const { analytics, fetchAnalytics } = useAppStore()

  useEffect(() => {
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 30000)
    return () => clearInterval(interval)
  }, [])

  const stats = [
    { label: 'Messages Today', value: formatNumber(analytics?.messagesToday || 0), icon: MessageSquare, color: 'text-blue-400', bg: 'bg-blue-500/10', trend: '+0%' },
    { label: 'AI Responses Today', value: formatNumber(analytics?.aiResponsesToday || 0), icon: Bot, color: 'text-violet-400', bg: 'bg-violet-500/10', trend: '+0%' },
    { label: 'Total Messages', value: formatNumber(analytics?.totalMessages || 0), icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', trend: '' },
    { label: 'Total AI Responses', value: formatNumber(analytics?.totalAiResponses || 0), icon: BarChart3, color: 'text-orange-400', bg: 'bg-orange-500/10', trend: '' },
    { label: 'Tokens Today', value: formatNumber(analytics?.tokensUsedToday || 0), icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10', trend: '' },
    { label: 'Avg Response Time', value: `${Math.round(analytics?.avgResponseTimeMs || 0)}ms`, icon: Clock, color: 'text-pink-400', bg: 'bg-pink-500/10', trend: '' },
  ]

  const dailyData = (analytics?.dailyStats || []).map((d) => ({
    date: d.date.slice(5),
    received: d.messagesReceived,
    sent: d.messagesSent,
    ai: d.aiResponses,
    tokens: Math.round(d.tokensUsed / 1000),
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="glass rounded-lg p-3 text-xs border border-border shadow-xl">
        <p className="font-medium text-foreground mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Message and AI usage statistics</p>
        </div>
        <button onClick={fetchAnalytics} className="btn-ghost">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="metric-card">
            <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Messages Chart */}
      {dailyData.length > 0 && (
        <div className="glass rounded-2xl p-5">
          <h3 className="font-medium text-foreground mb-5">Messages — Last 30 Days</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={dailyData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <defs>
                <linearGradient id="gradReceived" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradAi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="received" name="Received" stroke="#3b82f6" fill="url(#gradReceived)" strokeWidth={2} />
              <Area type="monotone" dataKey="ai" name="AI Responses" stroke="#8b5cf6" fill="url(#gradAi)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Token Usage Chart */}
      {dailyData.length > 0 && (
        <div className="glass rounded-2xl p-5">
          <h3 className="font-medium text-foreground mb-5">Token Usage (K) — Last 30 Days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dailyData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="tokens" name="Tokens (K)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Most Active Chats */}
      {(analytics?.mostActiveChats?.length || 0) > 0 && (
        <div className="glass rounded-2xl p-5">
          <h3 className="font-medium text-foreground mb-4">Most Active Chats</h3>
          <div className="space-y-2">
            {analytics!.mostActiveChats.map((chat, i) => (
              <div key={chat.sessionId} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <span className="text-sm font-bold text-muted-foreground w-5">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{chat.sessionId}</p>
                </div>
                <span className="badge badge-blue">{formatNumber(chat.messageCount)} msgs</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!analytics && (
        <div className="glass rounded-2xl p-10 text-center text-muted-foreground">
          <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No analytics data yet</p>
          <p className="text-xs mt-1">Data will appear after receiving WhatsApp messages</p>
        </div>
      )}
    </div>
  )
}
