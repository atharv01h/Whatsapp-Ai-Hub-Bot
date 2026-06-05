export interface WhatsAppStatus {
  status: 'DISCONNECTED' | 'CONNECTING' | 'QR_READY' | 'CONNECTED'
  qrCode?: string
  phoneNumber?: string
  profileName?: string
  profilePictureUrl?: string
  lastConnectedAt?: string
  isOnline?: boolean
}

export interface ChatSession {
  id: number
  sessionId: string
  phoneNumber: string
  contactName?: string
  profilePictureUrl?: string
  isGroup: boolean
  groupName?: string
  lastMessage?: string
  lastMessageAt?: string
  unreadCount: number
  totalMessages: number
  aiEnabled: boolean
  systemPrompt?: string
  createdAt?: string
}

export interface Message {
  id: number
  messageId?: string
  sessionId: string
  phoneNumber: string
  content?: string
  mediaUrl?: string
  mediaType?: string
  direction: 'INCOMING' | 'OUTGOING'
  messageType: 'TEXT' | 'IMAGE' | 'VOICE' | 'DOCUMENT' | 'VIDEO' | 'STICKER'
  status: 'SENT' | 'DELIVERED' | 'READ' | 'FAILED'
  isAiResponse: boolean
  aiModelUsed?: string
  tokensUsed?: number
  responseTimeMs?: number
  createdAt: string
}

export interface AiSettings {
  provider: string
  apiKey?: string
  baseUrl?: string
  model: string
  fallbackModel: string
  temperature: number
  maxTokens: number
  memorySize: number
  systemPrompt: string
  aiEnabled: boolean
  ragEnabled: boolean
  ragTopK: number
  voiceEnabled: boolean
  imageEnabled: boolean
}

export interface Provider {
  id: number
  name: string
  displayName: string
  baseUrl?: string
  apiKey?: string
  isActive: boolean
  isEnabled: boolean
  supportsVision: boolean
  supportsStreaming: boolean
}

export interface AiModel {
  id: number
  modelId: string
  name: string
  providerName: string
  contextWindow?: number
  maxTokens?: number
  inputPricePerMillion?: number
  outputPricePerMillion?: number
  supportsVision: boolean
  supportsFunctionCalling: boolean
  isPrimary: boolean
  isFallback: boolean
  isActive: boolean
  description?: string
}

export interface Document {
  id: number
  filename: string
  originalFilename: string
  filePath: string
  fileType: string
  fileSize: number
  chunkCount: number
  status: 'PROCESSING' | 'READY' | 'FAILED'
  errorMessage?: string
  createdAt: string
}

export interface LogEntry {
  id: number
  level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR'
  category?: string
  message: string
  details?: string
  phoneNumber?: string
  modelId?: string
  providerName?: string
  createdAt: string
}

export interface DailyStats {
  date: string
  messagesReceived: number
  messagesSent: number
  aiResponses: number
  tokensUsed: number
  avgResponseTimeMs: number
}

export interface AnalyticsDashboard {
  messagesToday: number
  totalMessages: number
  aiResponsesToday: number
  totalAiResponses: number
  tokensUsedToday: number
  totalTokensUsed: number
  avgResponseTimeMs: number
  dailyStats: DailyStats[]
  mostActiveChats: Array<{ sessionId: string; messageCount: number }>
}

export interface OpenRouterModel {
  id: string
  name: string
  contextLength: number
  description: string
  inputPrice: string
  outputPrice: string
}

export interface ContactCrm {
  id: number
  phoneNumber: string
  name?: string
  pushName?: string
  profilePictureUrl?: string
  isBusiness: boolean
  aiEnabled: boolean
  lastSeen?: string
  tags?: string
  notes?: string
  leadStage?: string
  leadScore: number
  assignedAgent?: string
  createdAt?: string
  updatedAt?: string
}

export interface SupportTicket {
  id: number
  ticketNumber: string
  contact?: ContactCrm
  subject: string
  status: 'OPEN' | 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  createdAt?: string
  updatedAt?: string
}

export interface Appointment {
  id: number
  contact?: ContactCrm
  slotStart: string
  slotEnd: string
  status: 'BOOKED' | 'CANCELLED' | 'COMPLETED'
  notes?: string
  createdAt?: string
}

export interface BroadcastCampaign {
  id: number
  name: string
  content: string
  scheduleType: 'IMMEDIATE' | 'SCHEDULED' | 'RECURRING'
  scheduledTime?: string
  status: 'DRAFT' | 'SENDING' | 'COMPLETED' | 'FAILED'
  deliveredCount: number
  readCount: number
  repliedCount: number
  createdAt?: string
}

export interface Invoice {
  id: number
  contact?: ContactCrm
  invoiceNumber: string
  itemsJson: string
  totalAmount: number
  status: 'PAID' | 'UNPAID' | 'CANCELLED' | 'OVERDUE'
  createdAt?: string
}

export interface Quotation {
  id: number
  contact?: ContactCrm
  quotationNumber: string
  itemsJson: string
  totalAmount: number
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED'
  createdAt?: string
}

export interface CompareResult {
  modelId: string
  modelName: string
  provider: string
  response: string
  responseTimeMs: number
  tokensUsed: number
  estimatedCost: number
}
