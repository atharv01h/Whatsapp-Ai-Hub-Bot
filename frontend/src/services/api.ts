import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('API error:', err.response?.data || err.message)
    return Promise.reject(err)
  }
)

// ─── WhatsApp ──────────────────────────────────────────────────────────────────
export const whatsappApi = {
  getStatus: () => api.get('/whatsapp/status').then((r) => r.data.data),
  getQr: () => api.get('/whatsapp/qr').then((r) => r.data.data),
  reconnect: () => api.post('/whatsapp/reconnect').then((r) => r.data),
  disconnect: () => api.post('/whatsapp/disconnect').then((r) => r.data),
}

// ─── Chats ────────────────────────────────────────────────────────────────────
export const chatsApi = {
  getAll: () => api.get('/chats').then((r) => r.data.data),
  getOne: (sessionId: string) => api.get(`/chats/${sessionId}`).then((r) => r.data.data),
  getMessages: (sessionId: string) => api.get(`/chats/${sessionId}/messages`).then((r) => r.data.data),
  toggleAi: (sessionId: string, aiEnabled: boolean) =>
    api.patch(`/chats/${sessionId}/ai`, { aiEnabled }).then((r) => r.data.data),
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export const settingsApi = {
  getAi: () => api.get('/settings/ai').then((r) => r.data.data),
  saveAi: (data: any) => api.put('/settings/ai', data).then((r) => r.data.data),
  getProviders: () => api.get('/settings/providers').then((r) => r.data.data),
  saveApiKey: (providerName: string, apiKey: string) =>
    api.put(`/settings/providers/${providerName}/key`, { apiKey }).then((r) => r.data),
  activateProvider: (name: string) =>
    api.post(`/settings/providers/${name}/activate`).then((r) => r.data),
  getModels: () => api.get('/settings/models').then((r) => r.data.data),
  setPrimaryModel: (modelId: string) =>
    api.post(`/settings/models/${encodeURIComponent(modelId)}/primary`).then((r) => r.data),
  setFallbackModel: (modelId: string) =>
    api.post(`/settings/models/${encodeURIComponent(modelId)}/fallback`).then((r) => r.data),
  getOpenRouterModels: () => api.get('/settings/models/openrouter').then((r) => r.data.data),
}

// ─── Knowledge Base ───────────────────────────────────────────────────────────
export const knowledgeApi = {
  getAll: () => api.get('/knowledge').then((r) => r.data.data),
  upload: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/knowledge/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data.data)
  },
  delete: (id: number) => api.delete(`/knowledge/${id}`).then((r) => r.data),
  search: (query: string, topK = 3) =>
    api.get('/knowledge/search', { params: { query, topK } }).then((r) => r.data.data),
}

// ─── Analytics ───────────────────────────────────────────────────────────────
export const analyticsApi = {
  getDashboard: () => api.get('/analytics').then((r) => r.data.data),
}

// ─── Logs ─────────────────────────────────────────────────────────────────────
export const logsApi = {
  getLogs: (page = 0, size = 100, level?: string) =>
    api.get('/logs', { params: { page, size, level } }).then((r) => r.data.data),
}

// ─── CRM ──────────────────────────────────────────────────────────────────────
export const crmApi = {
  getContacts: () => api.get('/crm/contacts').then((r) => r.data.data),
  getContact: (id: number) => api.get(`/crm/contacts/${id}`).then((r) => r.data.data),
  updateContact: (id: number, data: any) => api.put(`/crm/contacts/${id}`, data).then((r) => r.data.data),
  updateLeadStage: (id: number, stage: string) => api.patch(`/crm/contacts/${id}/stage`, { leadStage: stage }).then((r) => r.data.data),
}

// ─── Tickets ──────────────────────────────────────────────────────────────────
export const ticketsApi = {
  getTickets: () => api.get('/tickets').then((r) => r.data.data),
  createTicket: (data: any) => api.post('/tickets', data).then((r) => r.data.data),
  updateTicket: (id: number, data: any) => api.put(`/tickets/${id}`, data).then((r) => r.data.data),
  deleteTicket: (id: number) => api.delete(`/tickets/${id}`).then((r) => r.data),
}

// ─── Appointments ─────────────────────────────────────────────────────────────
export const appointmentsApi = {
  getAppointments: () => api.get('/appointments').then((r) => r.data.data),
  createAppointment: (data: any) => api.post('/appointments', data).then((r) => r.data.data),
  updateAppointment: (id: number, data: any) => api.put(`/appointments/${id}`, data).then((r) => r.data.data),
  cancelAppointment: (id: number) => api.delete(`/appointments/${id}`).then((r) => r.data),
}

// ─── Campaigns ───────────────────────────────────────────────────────────────
export const campaignsApi = {
  getCampaigns: () => api.get('/campaigns').then((r) => r.data.data),
  createCampaign: (data: any) => api.post('/campaigns', data).then((r) => r.data.data),
  triggerCampaign: (id: number) => api.post(`/campaigns/${id}/send`).then((r) => r.data.data),
  deleteCampaign: (id: number) => api.delete(`/campaigns/${id}`).then((r) => r.data),
}

// ─── Invoices & Billing ───────────────────────────────────────────────────────
export const billingApi = {
  getInvoices: () => api.get('/billing/invoices').then((r) => r.data.data),
  createInvoice: (data: any) => api.post('/billing/invoices', data).then((r) => r.data.data),
  payInvoice: (id: number) => api.put(`/billing/invoices/${id}/pay`).then((r) => r.data.data),
  getQuotations: () => api.get('/billing/quotations').then((r) => r.data.data),
  createQuotation: (data: any) => api.post('/billing/quotations', data).then((r) => r.data.data),
  updateQuotationStatus: (id: number, status: string) => api.put(`/billing/quotations/${id}/status`, { status }).then((r) => r.data.data),
}

// ─── AI Playground ────────────────────────────────────────────────────────────
export const playgroundApi = {
  compareModels: (prompt: string, models: string[]) =>
    api.post('/playground/compare', { prompt, models }).then((r) => r.data.data),
}

// ─── Branding & Router Settings ───────────────────────────────────────────────
export const brandingApi = {
  getBranding: () => api.get('/settings/branding').then((r) => r.data.data),
  saveBranding: (data: any) => api.put('/settings/branding', data).then((r) => r.data.data),
  getRouterSettings: () => api.get('/settings/router').then((r) => r.data.data),
  saveRouterSettings: (data: any) => api.put('/settings/router', data).then((r) => r.data.data),
}

export default api
