import { useEffect, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { whatsappApi } from '../services/api'
import { cn, formatRelative, formatNumber } from '../lib/utils'
import {
  Wifi, WifiOff, RefreshCw, QrCode, MessageSquare,
  Bot, Zap, Activity, Users, Clock, TrendingUp, Loader2
} from 'lucide-react'
import { subscribe } from '../services/websocket'

export default function Dashboard() {
  const { whatsappStatus, fetchWhatsAppStatus, setWhatsAppStatus, fetchAnalytics, analytics } = useAppStore()
  const [reconnecting, setReconnecting] = useState(false)
  const [showQr, setShowQr] = useState(false)

  useEffect(() => {
    fetchWhatsAppStatus()
    fetchAnalytics()

    const unsub = subscribe('/topic/whatsapp/status', (data) => {
      setWhatsAppStatus(data)
    })
    return unsub
  }, [])

  const handleReconnect = async () => {
    setReconnecting(true)
    try {
      await whatsappApi.reconnect()
      await fetchWhatsAppStatus()
    } finally {
      setTimeout(() => setReconnecting(false), 2000)
    }
  }

  const status = whatsappStatus?.status || 'DISCONNECTED'
  const isConnected = status === 'CONNECTED'
  const hasQr = status === 'QR_READY' && whatsappStatus?.qrCode

  const statusConfig = {
    CONNECTED: { label: 'Connected', color: 'text-success', bg: 'bg-success/10 border-success/20' },
    CONNECTING: { label: 'Connecting...', color: 'text-warning', bg: 'bg-warning/10 border-warning/20' },
    QR_READY: { label: 'Scan QR Code', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    DISCONNECTED: { label: 'Disconnected', color: 'text-muted-foreground', bg: 'bg-muted/50 border-border' },
  }[status]

  const metricCards = [
    { label: 'Messages Today', value: formatNumber(analytics?.messagesToday || 0), icon: MessageSquare, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Total Messages', value: formatNumber(analytics?.totalMessages || 0), icon: Activity, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { label: 'AI Responses Today', value: formatNumber(analytics?.aiResponsesToday || 0), icon: Bot, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Avg Response Time', value: `${Math.round(analytics?.avgResponseTimeMs || 0)}ms`, icon: Clock, color: 'text-orange-400', bg: 'bg-orange-500/10' },
    { label: 'Total AI Responses', value: formatNumber(analytics?.totalAiResponses || 0), icon: TrendingUp, color: 'text-pink-400', bg: 'bg-pink-500/10' },
    { label: 'Tokens Used Today', value: formatNumber(analytics?.tokensUsedToday || 0), icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">WhatsApp AI Hub</h1>
          <p className="text-xs font-semibold text-primary mt-0.5">by Atharv Hatwar</p>
          <p className="text-muted-foreground text-xs mt-1">Your AI-powered WhatsApp assistant</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { fetchWhatsAppStatus(); fetchAnalytics() }} className="btn-ghost">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* WhatsApp Status Card */}
      <div className={cn('glass rounded-2xl p-6 border', statusConfig.bg)}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center', statusConfig.bg, 'border')}>
              {isConnected ? (
                <Wifi className={cn('w-7 h-7', statusConfig.color)} />
              ) : status === 'CONNECTING' ? (
                <Loader2 className={cn('w-7 h-7 animate-spin', statusConfig.color)} />
              ) : status === 'QR_READY' ? (
                <QrCode className={cn('w-7 h-7', statusConfig.color)} />
              ) : (
                <WifiOff className="w-7 h-7 text-muted-foreground" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="font-semibold text-foreground text-lg">WhatsApp</h2>
                <span className={cn('badge', isConnected ? 'badge-green' : status === 'QR_READY' ? 'badge-blue' : 'badge-gray')}>
                  {statusConfig.label}
                </span>
              </div>
              {isConnected && (
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">{whatsappStatus?.profileName}</p>
                  <p className="text-xs text-muted-foreground">{whatsappStatus?.phoneNumber}</p>
                  {whatsappStatus?.lastConnectedAt && (
                    <p className="text-xs text-muted-foreground">
                      Connected {formatRelative(whatsappStatus.lastConnectedAt)}
                    </p>
                  )}
                </div>
              )}
              {!isConnected && status !== 'QR_READY' && (
                <p className="text-sm text-muted-foreground">WhatsApp is not connected. Generate a QR code to connect.</p>
              )}
              {status === 'QR_READY' && (
                <p className="text-sm text-muted-foreground">Open WhatsApp → Linked Devices → Scan QR Code</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {hasQr && (
              <button onClick={() => setShowQr(!showQr)} className="btn-secondary">
                <QrCode className="w-4 h-4" />
                {showQr ? 'Hide QR' : 'Show QR'}
              </button>
            )}
            <button
              onClick={handleReconnect}
              disabled={reconnecting || status === 'CONNECTING'}
              className="btn-primary disabled:opacity-50"
            >
              {reconnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Reconnect
            </button>
          </div>
        </div>

        {/* QR Code Display */}
        {showQr && hasQr && (
          <div className="mt-6 flex flex-col items-center animate-fade-in">
            <div className="p-4 bg-white rounded-2xl shadow-xl">
              <img src={whatsappStatus!.qrCode} alt="WhatsApp QR Code" className="w-64 h-64" />
            </div>
            <p className="mt-3 text-sm text-muted-foreground text-center">
              Scan this QR code with WhatsApp → Linked Devices → Link a Device
            </p>
          </div>
        )}
      </div>

      {/* QR Auto-Show when QR_READY */}
      {status === 'QR_READY' && whatsappStatus?.qrCode && !showQr && (
        <div className="glass rounded-2xl p-6 flex flex-col items-center animate-fade-in">
          <h3 className="text-base font-semibold mb-2 text-foreground">Scan QR Code</h3>
          <p className="text-sm text-muted-foreground mb-5">
            Open WhatsApp on your phone → Linked Devices → Scan this code
          </p>
          <div className="p-4 bg-white rounded-2xl shadow-xl">
            <img src={whatsappStatus.qrCode} alt="WhatsApp QR Code" className="w-72 h-72" />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">QR code expires in 60 seconds. Click Reconnect to regenerate.</p>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {metricCards.map((card) => (
          <div key={card.label} className="metric-card animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', card.bg)}>
                <card.icon className={cn('w-4 h-4', card.color)} />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{card.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold text-foreground mb-4">Quick Start</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-muted-foreground">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <span className="text-lg">1️⃣</span>
            <div>
              <p className="font-medium text-foreground">Connect WhatsApp</p>
              <p>Scan the QR code above with WhatsApp → Linked Devices</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <span className="text-lg">2️⃣</span>
            <div>
              <p className="font-medium text-foreground">Configure AI Provider</p>
              <p>Go to AI Settings → Enter your API key → Select provider</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <span className="text-lg">3️⃣</span>
            <div>
              <p className="font-medium text-foreground">Select a Model</p>
              <p>Choose your primary and fallback AI model</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <span className="text-lg">4️⃣</span>
            <div>
              <p className="font-medium text-foreground">Start Chatting</p>
              <p>Send a WhatsApp message and AI will reply automatically</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-muted-foreground pt-4 border-t border-border/50 mt-6">
        Created by Atharv Hatwar
      </div>
    </div>
  )
}
