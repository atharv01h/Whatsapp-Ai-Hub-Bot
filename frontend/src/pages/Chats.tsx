import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { subscribe } from '../services/websocket'
import { cn, formatTime, getInitials, truncate } from '../lib/utils'
import { Bot, User, Search, MessageSquare } from 'lucide-react'
import { chatsApi } from '../services/api'

export default function Chats() {
  const {
    chats, fetchChats, activeSessionId, setActiveSession,
    messages, fetchMessages, addMessage
  } = useAppStore()
  const [search, setSearch] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const activeMessages = activeSessionId ? (messages[activeSessionId] || []) : []

  useEffect(() => {
    fetchChats()
  }, [])

  useEffect(() => {
    if (!activeSessionId) return
    fetchMessages(activeSessionId)

    const unsub = subscribe(`/topic/messages/${activeSessionId}`, (msg) => {
      addMessage(activeSessionId, msg)
    })
    return unsub
  }, [activeSessionId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeMessages.length])

  const filtered = chats.filter((c) => {
    const q = search.toLowerCase()
    return (c.contactName || c.phoneNumber || '').toLowerCase().includes(q)
  })

  const activeChat = chats.find((c) => c.sessionId === activeSessionId)

  const handleToggleAi = async () => {
    if (!activeSessionId || !activeChat) return
    await chatsApi.toggleAi(activeSessionId, !activeChat.aiEnabled)
    fetchChats()
  }

  return (
    <div className="flex h-screen">
      {/* Chat List */}
      <div className="w-80 flex-shrink-0 border-r border-border flex flex-col bg-card">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold text-foreground mb-3">Chats</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search chats..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-8 h-8 text-xs"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm">
              <MessageSquare className="w-8 h-8 mb-2 opacity-40" />
              <p>No chats yet</p>
              <p className="text-xs mt-1">Messages will appear when received</p>
            </div>
          )}
          {filtered.map((chat) => (
            <button
              key={chat.sessionId}
              onClick={() => setActiveSession(chat.sessionId)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors text-left border-b border-border/50',
                activeSessionId === chat.sessionId && 'bg-primary/5 border-l-2 border-l-primary'
              )}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                {getInitials(chat.contactName || chat.phoneNumber)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm text-foreground truncate">
                    {chat.contactName || chat.phoneNumber}
                  </span>
                  <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                    {formatTime(chat.lastMessageAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-xs text-muted-foreground truncate">
                    {truncate(chat.lastMessage || 'No messages yet', 35)}
                  </p>
                  <div className="flex items-center gap-1 ml-2">
                    {chat.aiEnabled
                      ? <Bot className="w-3 h-3 text-success flex-shrink-0" />
                      : <Bot className="w-3 h-3 text-muted-foreground flex-shrink-0" />}
                    {chat.unreadCount > 0 && (
                      <span className="bg-success text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Message View */}
      <div className="flex-1 flex flex-col bg-background">
        {!activeSessionId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg font-medium">Select a conversation</p>
            <p className="text-sm mt-1">Choose a chat from the left to view messages</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="px-5 py-3 border-b border-border flex items-center justify-between bg-card">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-sm font-semibold">
                  {getInitials(activeChat?.contactName || activeChat?.phoneNumber)}
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">
                    {activeChat?.contactName || activeChat?.phoneNumber}
                  </p>
                  <p className="text-xs text-muted-foreground">{activeChat?.phoneNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">AI Auto-Reply</span>
                <button
                  onClick={handleToggleAi}
                  className={cn(
                    'flex items-center gap-1 text-xs px-3 py-1.5 rounded-full transition-all',
                    activeChat?.aiEnabled
                      ? 'bg-success/15 text-success'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  <Bot className="w-3 h-3" />
                  {activeChat?.aiEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeMessages.length === 0 && (
                <div className="flex items-center justify-center h-40">
                  <p className="text-sm text-muted-foreground">No messages in this conversation</p>
                </div>
              )}
              {activeMessages.map((msg) => {
                const isIncoming = msg.direction === 'INCOMING'
                return (
                  <div
                    key={msg.id}
                    className={cn('flex', isIncoming ? 'justify-start' : 'justify-end')}
                  >
                    {isIncoming && (
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center mr-2 flex-shrink-0 mt-auto">
                        <User className="w-3.5 h-3.5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="max-w-[70%] space-y-1">
                      <div className={cn(
                        'chat-bubble',
                        isIncoming ? 'incoming' : msg.isAiResponse ? 'ai' : 'outgoing'
                      )}>
                        {msg.content || `[${msg.messageType}]`}
                      </div>
                      <div className={cn('flex items-center gap-1 px-1', isIncoming ? 'justify-start' : 'justify-end')}>
                        {msg.isAiResponse && (
                          <Bot className="w-3 h-3 text-violet-400" />
                        )}
                        {msg.aiModelUsed && (
                          <span className="text-xs text-muted-foreground">{msg.aiModelUsed}</span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {formatTime(msg.createdAt)}
                        </span>
                      </div>
                    </div>
                    {!isIncoming && (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center ml-2 flex-shrink-0 mt-auto">
                        <Bot className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
