import { create } from 'zustand'
import { WhatsAppStatus, ChatSession, Message, AiSettings, AnalyticsDashboard } from '../types'
import { whatsappApi, chatsApi, settingsApi, analyticsApi } from '../services/api'

interface AppState {
  // Theme
  theme: 'dark' | 'light'
  toggleTheme: () => void

  // WhatsApp
  whatsappStatus: WhatsAppStatus | null
  fetchWhatsAppStatus: () => Promise<void>
  setWhatsAppStatus: (status: WhatsAppStatus) => void

  // Chats
  chats: ChatSession[]
  activeSessionId: string | null
  messages: Record<string, Message[]>
  fetchChats: () => Promise<void>
  setActiveSession: (sessionId: string | null) => void
  fetchMessages: (sessionId: string) => Promise<void>
  addMessage: (sessionId: string, message: Message) => void
  updateChat: (chat: ChatSession) => void

  // Settings
  aiSettings: AiSettings | null
  fetchAiSettings: () => Promise<void>
  setAiSettings: (settings: AiSettings) => void

  // Analytics
  analytics: AnalyticsDashboard | null
  fetchAnalytics: () => Promise<void>

  // Sidebar
  sidebarCollapsed: boolean
  toggleSidebar: () => void
}

export const useAppStore = create<AppState>((set, get) => ({
  // ─── Theme ────────────────────────────────────────────────────────────────
  theme: (localStorage.getItem('theme') as 'dark' | 'light') || 'dark',
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('theme', next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    set({ theme: next })
  },

  // ─── WhatsApp ─────────────────────────────────────────────────────────────
  whatsappStatus: null,
  fetchWhatsAppStatus: async () => {
    try {
      const status = await whatsappApi.getStatus()
      set({ whatsappStatus: status })
    } catch (e) {
      console.error('Failed to fetch WA status', e)
    }
  },
  setWhatsAppStatus: (status) => set({ whatsappStatus: status }),

  // ─── Chats ────────────────────────────────────────────────────────────────
  chats: [],
  activeSessionId: null,
  messages: {},
  fetchChats: async () => {
    try {
      const chats = await chatsApi.getAll()
      set({ chats })
    } catch (e) {
      console.error('Failed to fetch chats', e)
    }
  },
  setActiveSession: (sessionId) => set({ activeSessionId: sessionId }),
  fetchMessages: async (sessionId) => {
    try {
      const msgs = await chatsApi.getMessages(sessionId)
      set((s) => ({ messages: { ...s.messages, [sessionId]: msgs } }))
    } catch (e) {
      console.error('Failed to fetch messages', e)
    }
  },
  addMessage: (sessionId, message) => {
    set((s) => {
      const existing = s.messages[sessionId] || []
      const alreadyExists = existing.some((m) => m.id === message.id)
      if (alreadyExists) return s
      return { messages: { ...s.messages, [sessionId]: [...existing, message] } }
    })
    // Update last message in chat list
    set((s) => ({
      chats: s.chats.map((c) =>
        c.sessionId === sessionId
          ? { ...c, lastMessage: message.content, lastMessageAt: message.createdAt }
          : c
      ),
    }))
  },
  updateChat: (updatedChat) => {
    set((s) => ({
      chats: s.chats.some((c) => c.sessionId === updatedChat.sessionId)
        ? s.chats.map((c) => (c.sessionId === updatedChat.sessionId ? updatedChat : c))
        : [updatedChat, ...s.chats],
    }))
  },

  // ─── Settings ─────────────────────────────────────────────────────────────
  aiSettings: null,
  fetchAiSettings: async () => {
    try {
      const settings = await settingsApi.getAi()
      set({ aiSettings: settings })
    } catch (e) {
      console.error('Failed to fetch AI settings', e)
    }
  },
  setAiSettings: (settings) => set({ aiSettings: settings }),

  // ─── Analytics ────────────────────────────────────────────────────────────
  analytics: null,
  fetchAnalytics: async () => {
    try {
      const analytics = await analyticsApi.getDashboard()
      set({ analytics })
    } catch (e) {
      console.error('Failed to fetch analytics', e)
    }
  },

  // ─── Sidebar ──────────────────────────────────────────────────────────────
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}))
