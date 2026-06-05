import { useEffect, useRef, useState } from 'react'
import { logsApi } from '../services/api'
import { LogEntry } from '../types'
import { subscribe } from '../services/websocket'
import { cn } from '../lib/utils'
import { format, parseISO } from 'date-fns'
import { RefreshCw, Filter, Trash2, FileText } from 'lucide-react'

const LEVEL_COLORS: Record<string, string> = {
  DEBUG: 'text-muted-foreground bg-muted/50',
  INFO: 'text-blue-400 bg-blue-500/10',
  WARN: 'text-warning bg-warning/10',
  ERROR: 'text-destructive bg-destructive/10',
}

const LEVEL_DOT: Record<string, string> = {
  DEBUG: 'bg-muted-foreground',
  INFO: 'bg-blue-400',
  WARN: 'bg-warning',
  ERROR: 'bg-destructive',
}

export default function Logs() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [filter, setFilter] = useState<string>('')
  const [autoScroll, setAutoScroll] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadLogs()
    const unsub = subscribe('/topic/logs', (log: LogEntry) => {
      setLogs((prev) => [log, ...prev].slice(0, 500))
    })
    return unsub
  }, [])

  useEffect(() => {
    if (autoScroll) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length, autoScroll])

  async function loadLogs() {
    const page = await logsApi.getLogs(0, 200, filter || undefined)
    setLogs(page.content || [])
  }

  useEffect(() => { loadLogs() }, [filter])

  const displayed = [...logs].reverse()

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Logs</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-time application and message logs</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoScroll((v) => !v)}
            className={cn('btn-ghost text-xs', autoScroll && 'text-primary')}
          >
            {autoScroll ? '↓ Auto-scroll ON' : '↓ Auto-scroll OFF'}
          </button>
          <button onClick={loadLogs} className="btn-ghost">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button onClick={() => setLogs([])} className="btn-ghost text-destructive">
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>

      {/* Level Filter */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-muted-foreground" />
        {['', 'INFO', 'WARN', 'ERROR', 'DEBUG'].map((level) => (
          <button
            key={level}
            onClick={() => setFilter(level)}
            className={cn(
              'px-3 py-1 rounded-full text-xs font-medium transition-all',
              filter === level
                ? level === '' ? 'bg-foreground text-background' : LEVEL_COLORS[level] + ' ring-1 ring-current'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            {level || 'All'}
          </button>
        ))}
        <span className="text-xs text-muted-foreground ml-2">{logs.length} entries</span>
      </div>

      {/* Log Entries */}
      <div className="glass rounded-2xl overflow-hidden">
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <FileText className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">No logs yet</p>
          </div>
        ) : (
          <div className="font-mono text-xs">
            <div className="flex items-center gap-4 px-4 py-2 bg-muted/50 border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
              <span className="w-36">Time</span>
              <span className="w-14">Level</span>
              <span className="w-40">Category</span>
              <span className="flex-1">Message</span>
            </div>
            <div className="max-h-[600px] overflow-y-auto">
              {displayed.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-4 px-4 py-2 border-b border-border/50 hover:bg-muted/30 transition-colors"
                >
                  <span className="w-36 text-muted-foreground flex-shrink-0 pt-0.5">
                    {log.createdAt ? format(parseISO(log.createdAt), 'HH:mm:ss.SSS') : ''}
                  </span>
                  <span className={cn('w-14 flex-shrink-0 flex items-center gap-1')}>
                    <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', LEVEL_DOT[log.level])} />
                    <span className={cn('text-xs', LEVEL_COLORS[log.level]?.split(' ')[0])}>{log.level}</span>
                  </span>
                  <span className="w-40 text-muted-foreground flex-shrink-0 truncate pt-0.5">
                    {log.category?.replace(/_/g, ' ')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground break-words">{log.message}</p>
                    {log.details && (
                      <p className="text-muted-foreground mt-0.5 break-words">{log.details}</p>
                    )}
                    {log.phoneNumber && (
                      <p className="text-muted-foreground/70 mt-0.5">📱 {log.phoneNumber}</p>
                    )}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
