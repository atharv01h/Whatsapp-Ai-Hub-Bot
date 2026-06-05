import { useAppStore } from '../store/useAppStore'
import { whatsappApi } from '../services/api'
import { useState } from 'react'
import { cn } from '../lib/utils'
import {
  Server, Wifi, Database, Cpu, RefreshCw, Loader2,
  AlertTriangle, CheckCircle, Info, ExternalLink
} from 'lucide-react'

export default function System() {
  const { whatsappStatus, fetchWhatsAppStatus } = useAppStore()
  const [reconnecting, setReconnecting] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)

  const isConnected = whatsappStatus?.status === 'CONNECTED'

  const handleReconnect = async () => {
    setReconnecting(true)
    try {
      await whatsappApi.reconnect()
      setTimeout(fetchWhatsAppStatus, 2000)
    } finally {
      setTimeout(() => setReconnecting(false), 3000)
    }
  }

  const handleDisconnect = async () => {
    setDisconnecting(true)
    try {
      await whatsappApi.disconnect()
      await fetchWhatsAppStatus()
    } finally {
      setDisconnecting(false)
    }
  }

  const services = [
    {
      name: 'Spring Boot Backend',
      desc: 'Java 21 · Spring Boot 3 · SQLite',
      url: 'http://localhost:8080',
      status: 'online',
    },
    {
      name: 'WhatsApp Service (Baileys)',
      desc: 'Node.js · Baileys',
      url: 'http://localhost:3001',
      status: isConnected ? 'connected' : 'online',
    },
    {
      name: 'Frontend (Vite + React)',
      desc: 'React 18 · TypeScript · TailwindCSS',
      url: 'http://localhost:5173',
      status: 'online',
    },
  ]

  const statusBadge = (s: string) => ({
    online: <span className="badge badge-green">Online</span>,
    connected: <span className="badge badge-green">Connected</span>,
    offline: <span className="badge badge-red">Offline</span>,
  }[s] || <span className="badge badge-gray">Unknown</span>)

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System</h1>
          <p className="text-sm text-muted-foreground mt-1">Service status and WhatsApp connection management</p>
        </div>
      </div>

      {/* WhatsApp Control */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Wifi className="w-4 h-4" />
          WhatsApp Connection
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
            <div>
              <p className="font-medium text-foreground">Connection Status</p>
              <p className="text-xs text-muted-foreground">
                {whatsappStatus?.status || 'DISCONNECTED'}
                {whatsappStatus?.phoneNumber ? ` · ${whatsappStatus.phoneNumber}` : ''}
              </p>
            </div>
            <div className={cn('status-dot', (whatsappStatus?.status || 'disconnected').toLowerCase())} />
          </div>

          {isConnected && (
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-muted/50 text-sm">
                <p className="text-muted-foreground text-xs">Profile Name</p>
                <p className="font-medium text-foreground mt-0.5">{whatsappStatus?.profileName || 'Unknown'}</p>
              </div>
              <div className="p-3 rounded-xl bg-muted/50 text-sm">
                <p className="text-muted-foreground text-xs">Phone Number</p>
                <p className="font-medium text-foreground mt-0.5">{whatsappStatus?.phoneNumber || 'Unknown'}</p>
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button onClick={handleReconnect} disabled={reconnecting} className="btn-primary">
              {reconnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Reconnect
            </button>
            <button onClick={handleDisconnect} disabled={disconnecting || !isConnected} className="btn-danger">
              {disconnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
              Disconnect
            </button>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Server className="w-4 h-4" />
          Services
        </h3>
        <div className="space-y-3">
          {services.map((svc) => (
            <div key={svc.name} className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-4 h-4 text-success" />
                <div>
                  <p className="font-medium text-foreground text-sm">{svc.name}</p>
                  <p className="text-xs text-muted-foreground">{svc.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {statusBadge(svc.status)}
                <a
                  href={svc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost p-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Cpu className="w-4 h-4" />
          Technology Stack
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { name: 'Java 21', desc: 'Backend runtime' },
            { name: 'Spring Boot 3', desc: 'Web framework' },
            { name: 'SQLite', desc: 'Local database' },
            { name: 'LangChain4j', desc: 'AI/RAG framework' },
            { name: 'Baileys', desc: 'WhatsApp client' },
            { name: 'Node.js', desc: 'WA service runtime' },
            { name: 'React 18', desc: 'UI framework' },
            { name: 'Vite', desc: 'Build tool' },
            { name: 'TailwindCSS', desc: 'Styling' },
            { name: 'Zustand', desc: 'State management' },
            { name: 'STOMP/WebSocket', desc: 'Real-time comms' },
            { name: 'Recharts', desc: 'Analytics charts' },
          ].map((tech) => (
            <div key={tech.name} className="p-3 rounded-lg bg-muted/50">
              <p className="font-medium text-sm text-foreground">{tech.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{tech.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* WhatsApp Commands Reference */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Info className="w-4 h-4" />
          WhatsApp Commands
        </h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {[
            ['/help', 'Show all available commands'],
            ['/models', 'List available AI models'],
            ['/model <id>', 'Switch to a specific model'],
            ['/provider <name>', 'Switch AI provider'],
            ['/ai on', 'Enable AI auto-reply'],
            ['/ai off', 'Disable AI auto-reply'],
            ['/status', 'Show current AI status'],
            ['/clear', 'Clear conversation history'],
          ].map(([cmd, desc]) => (
            <div key={cmd} className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/50">
              <code className="font-mono text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded whitespace-nowrap">{cmd}</code>
              <span className="text-xs text-muted-foreground">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
