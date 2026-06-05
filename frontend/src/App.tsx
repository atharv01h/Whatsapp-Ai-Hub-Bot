import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAppStore } from './store/useAppStore'
import { connectWebSocket, subscribe } from './services/websocket'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Chats from './pages/Chats'
import AiSettings from './pages/AiSettings'
import Playground from './pages/Playground'
import Branding from './pages/Branding'
import KnowledgeBase from './pages/KnowledgeBase'
import Crm from './pages/Crm'
import Leads from './pages/Leads'
import Pipeline from './pages/Pipeline'
import Tickets from './pages/Tickets'
import Campaigns from './pages/Campaigns'
import Broadcasts from './pages/Broadcasts'
import Appointments from './pages/Appointments'
import Analytics from './pages/Analytics'
import Logs from './pages/Logs'
import Settings from './pages/Settings'
import System from './pages/System'
import About from './pages/About'

export default function App() {
  const { theme, fetchWhatsAppStatus, setWhatsAppStatus, fetchChats, addMessage, updateChat } =
    useAppStore()

  // Apply theme on mount and changes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Bootstrap
  useEffect(() => {
    fetchWhatsAppStatus()
    fetchChats()
    connectWebSocket()

    const unsub1 = subscribe('/topic/whatsapp/status', (data) => {
      setWhatsAppStatus(data)
    })

    const unsub2 = subscribe('/topic/chats', (chat) => {
      updateChat(chat)
    })

    // Polling fallback for WA status
    const interval = setInterval(() => fetchWhatsAppStatus(), 10000)

    return () => {
      unsub1()
      unsub2()
      clearInterval(interval)
    }
  }, [])

  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chats" element={<Chats />} />
            <Route path="/ai-settings" element={<AiSettings />} />
            <Route path="/playground" element={<Playground />} />
            <Route path="/branding" element={<Branding />} />
            <Route path="/knowledge" element={<KnowledgeBase />} />
            <Route path="/crm" element={<Crm />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/pipeline" element={<Pipeline />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/broadcasts" element={<Broadcasts />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/system" element={<System />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
