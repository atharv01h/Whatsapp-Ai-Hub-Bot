import { Client } from '@stomp/stompjs'

import SockJS from 'sockjs-client'

type Handler = (data: any) => void
const handlers: Map<string, Set<Handler>> = new Map()
let client: Client | null = null
let connected = false

export function connectWebSocket() {
  if (client?.active) return

  client = new Client({
    webSocketFactory: () => new SockJS('/ws'),
    reconnectDelay: 5000,
    onConnect: () => {
      connected = true
      console.log('WebSocket connected')
      handlers.forEach((_, topic) => {
        subscribeOnClient(topic)
      })
    },
    onDisconnect: () => {
      connected = false
      console.log('WebSocket disconnected')
    },
    onStompError: (frame) => {
      console.error('STOMP error', frame)
    },
  })

  client.activate()
}

function subscribeOnClient(topic: string) {
  if (!client?.active) return
  client.subscribe(topic, (msg) => {
    const data = JSON.parse(msg.body)
    handlers.get(topic)?.forEach((h) => h(data))
  })
}

export function subscribe(topic: string, handler: Handler): () => void {
  if (!handlers.has(topic)) {
    handlers.set(topic, new Set())
    if (connected) subscribeOnClient(topic)
  }
  handlers.get(topic)!.add(handler)
  return () => {
    handlers.get(topic)?.delete(handler)
  }
}

export function disconnectWebSocket() {
  client?.deactivate()
  client = null
  connected = false
}
