import { useEffect, useState } from 'react'
import { brandingApi, billingApi, crmApi } from '../services/api'
import { ContactCrm, Invoice, Quotation } from '../types'
import {
  Loader2, Save, Check, Settings2, FileText, Plus,
  CreditCard, CheckCircle2, User, Trash2, X, RefreshCw, Sparkles
} from 'lucide-react'
import { cn } from '../lib/utils'

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'router' | 'billing'>('router')
  const [contacts, setContacts] = useState<ContactCrm[]>([])

  // AI Router Settings State
  const [routerSettings, setRouterSettings] = useState<Record<string, string>>({})
  const [savingRouter, setSavingRouter] = useState(false)
  const [savedRouter, setSavedRouter] = useState(false)

  // Billing State
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [billingTab, setBillingTab] = useState<'invoices' | 'quotations'>('invoices')
  const [loadingBilling, setLoadingBilling] = useState(true)

  // Invoice / Quotation Modal Form State
  const [modalOpen, setModalOpen] = useState(false)
  const [modalType, setModalType] = useState<'invoice' | 'quotation'>('invoice')
  const [contactId, setContactId] = useState('')
  const [docNumber, setDocNumber] = useState('')
  const [items, setItems] = useState<Array<{ desc: string; qty: number; price: number }>>([{ desc: '', qty: 1, price: 0 }])
  const [savingDoc, setSavingDoc] = useState(false)

  useEffect(() => {
    loadRouter()
    loadBilling()
  }, [])

  const loadRouter = () => {
    brandingApi.getRouterSettings().then(setRouterSettings).catch(console.error)
  }

  const loadBilling = async () => {
    setLoadingBilling(true)
    try {
      const [inv, quot, c] = await Promise.all([
        billingApi.getInvoices(),
        billingApi.getQuotations(),
        crmApi.getContacts()
      ])
      setInvoices(inv || [])
      setQuotations(quot || [])
      setContacts(c || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingBilling(false)
    }
  }

  // Router Action handlers
  const handleSaveRouter = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingRouter(true)
    try {
      const res = await brandingApi.saveRouterSettings(routerSettings)
      setRouterSettings(res)
      setSavedRouter(true)
      setTimeout(() => setSavedRouter(false), 2000)
    } catch (err) {
      console.error(err)
    } finally {
      setSavingRouter(false)
    }
  }

  const handleRouterChange = (key: string, val: string) => {
    setRouterSettings(prev => ({ ...prev, [key]: val }))
  }

  // Invoice / Quotation Form Handlers
  const handleOpenDocModal = (type: 'invoice' | 'quotation') => {
    setModalType(type)
    setContactId(contacts[0]?.id.toString() || '')
    const randNum = Math.floor(1000 + Math.random() * 9000)
    setDocNumber(type === 'invoice' ? `INV-${randNum}` : `QT-${randNum}`)
    setItems([{ desc: '', qty: 1, price: 0 }])
    setModalOpen(true)
  }

  const handleAddItemRow = () => {
    setItems(prev => [...prev, { desc: '', qty: 1, price: 0 }])
  }

  const handleRemoveItemRow = (idx: number) => {
    if (items.length === 1) return
    setItems(prev => prev.filter((_, i) => i !== idx))
  }

  const handleItemChange = (idx: number, field: string, val: any) => {
    setItems(prev => prev.map((item, i) => {
      if (i === idx) {
        return { ...item, [field]: val }
      }
      return item
    }))
  }

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactId || !docNumber) return
    setSavingDoc(true)

    const total = items.reduce((sum, item) => sum + (item.qty * item.price), 0)
    const payload = {
      contactId: parseInt(contactId),
      itemsJson: JSON.stringify(items),
      totalAmount: total,
      ...(modalType === 'invoice' ? { invoiceNumber: docNumber } : { quotationNumber: docNumber })
    }

    try {
      if (modalType === 'invoice') {
        await billingApi.createInvoice({ ...payload, status: 'UNPAID' })
      } else {
        await billingApi.createQuotation({ ...payload, status: 'DRAFT' })
      }
      setModalOpen(false)
      loadBilling()
    } catch (e) {
      console.error(e)
    } finally {
      setSavingDoc(false)
    }
  }

  const handlePayInvoice = async (id: number) => {
    try {
      await billingApi.payInvoice(id)
      loadBilling()
    } catch (e) {
      console.error(e)
    }
  }

  const handleAcceptQuotation = async (id: number) => {
    try {
      await billingApi.updateQuotationStatus(id, 'ACCEPTED')
      loadBilling()
    } catch (e) {
      console.error(e)
    }
  }

  const handleRejectQuotation = async (id: number) => {
    try {
      await billingApi.updateQuotationStatus(id, 'REJECTED')
      loadBilling()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings & Operations</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure AI prompt routing pathways and manage invoices & quotations</p>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex gap-1 p-1 bg-muted rounded-xl max-w-md">
        <button
          onClick={() => setActiveTab('router')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
            activeTab === 'router'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Settings2 className="w-3.5 h-3.5" />
          AI Router Config
        </button>
        <button
          onClick={() => setActiveTab('billing')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
            activeTab === 'billing'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <FileText className="w-3.5 h-3.5" />
          Billing Suite
        </button>
      </div>

      {/* AI Router Content */}
      {activeTab === 'router' && (
        <form onSubmit={handleSaveRouter} className="space-y-6 max-w-4xl">
          <div className="glass rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Routing Mode Selection
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Router Mode</label>
                <select
                  value={routerSettings.mode || 'manual'}
                  onChange={e => handleRouterChange('mode', e.target.value)}
                  className="input-field"
                >
                  <option value="manual">Manual (Primary & Fallback Default)</option>
                  <option value="automatic">Automatic Routing (Intent-based)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-foreground text-sm">Automatic Routing Intents</h3>
            <p className="text-xs text-muted-foreground">Select which models are selected when our intent parser matches input topics</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Coding */}
              <div className="p-3 bg-muted/40 rounded-xl border border-border/60 space-y-2">
                <p className="font-semibold text-foreground">Coding Intent</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-muted-foreground block mb-1">Provider</label>
                    <input
                      type="text"
                      value={routerSettings.codingProvider || ''}
                      onChange={e => handleRouterChange('codingProvider', e.target.value)}
                      className="input-field py-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground block mb-1">Model ID</label>
                    <input
                      type="text"
                      value={routerSettings.codingModel || ''}
                      onChange={e => handleRouterChange('codingModel', e.target.value)}
                      className="input-field py-1"
                    />
                  </div>
                </div>
              </div>

              {/* Reasoning */}
              <div className="p-3 bg-muted/40 rounded-xl border border-border/60 space-y-2">
                <p className="font-semibold text-foreground">Reasoning & Logic Intent</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-muted-foreground block mb-1">Provider</label>
                    <input
                      type="text"
                      value={routerSettings.reasoningProvider || ''}
                      onChange={e => handleRouterChange('reasoningProvider', e.target.value)}
                      className="input-field py-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground block mb-1">Model ID</label>
                    <input
                      type="text"
                      value={routerSettings.reasoningModel || ''}
                      onChange={e => handleRouterChange('reasoningModel', e.target.value)}
                      className="input-field py-1"
                    />
                  </div>
                </div>
              </div>

              {/* Vision */}
              <div className="p-3 bg-muted/40 rounded-xl border border-border/60 space-y-2">
                <p className="font-semibold text-foreground">Vision & OCR Intent</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-muted-foreground block mb-1">Provider</label>
                    <input
                      type="text"
                      value={routerSettings.visionProvider || ''}
                      onChange={e => handleRouterChange('visionProvider', e.target.value)}
                      className="input-field py-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground block mb-1">Model ID</label>
                    <input
                      type="text"
                      value={routerSettings.visionModel || ''}
                      onChange={e => handleRouterChange('visionModel', e.target.value)}
                      className="input-field py-1"
                    />
                  </div>
                </div>
              </div>

              {/* Default */}
              <div className="p-3 bg-muted/40 rounded-xl border border-border/60 space-y-2">
                <p className="font-semibold text-foreground">General / Support Default</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-muted-foreground block mb-1">Provider</label>
                    <input
                      type="text"
                      value={routerSettings.defaultProvider || ''}
                      onChange={e => handleRouterChange('defaultProvider', e.target.value)}
                      className="input-field py-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground block mb-1">Model ID</label>
                    <input
                      type="text"
                      value={routerSettings.defaultModel || ''}
                      onChange={e => handleRouterChange('defaultModel', e.target.value)}
                      className="input-field py-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingRouter} className="btn-primary">
              {savingRouter ? <Loader2 className="w-4 h-4 animate-spin" /> : savedRouter ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {savedRouter ? 'Saved Routing Mode!' : 'Save Routing Settings'}
            </button>
          </div>
        </form>
      )}

      {/* Billing Suite Content */}
      {activeTab === 'billing' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
              <button
                onClick={() => setBillingTab('invoices')}
                className={cn(
                  'px-3 py-1 rounded text-xs font-semibold',
                  billingTab === 'invoices' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
                )}
              >
                Invoices
              </button>
              <button
                onClick={() => setBillingTab('quotations')}
                className={cn(
                  'px-3 py-1 rounded text-xs font-semibold',
                  billingTab === 'quotations' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
                )}
              >
                Quotations
              </button>
            </div>

            <div className="flex gap-2">
              <button onClick={loadBilling} className="btn-secondary text-xs">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleOpenDocModal(billingTab === 'invoices' ? 'invoice' : 'quotation')}
                className="btn-primary text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Generate {billingTab === 'invoices' ? 'Invoice' : 'Quotation'}
              </button>
            </div>
          </div>

          <div className="glass rounded-2xl overflow-hidden border border-border/60">
            {loadingBilling ? (
              <div className="flex justify-center py-16">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : billingTab === 'invoices' ? (
              invoices.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-10">No invoice records.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/40 font-semibold text-muted-foreground text-[10px] tracking-wider uppercase">
                        <th className="p-3">Doc #</th>
                        <th className="p-3">Contact</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {invoices.map(inv => (
                        <tr key={inv.id} className="hover:bg-muted/15 transition-colors">
                          <td className="p-3 font-mono font-bold text-foreground">{inv.invoiceNumber}</td>
                          <td className="p-3">
                            <div className="font-semibold text-foreground">{inv.contact?.name || inv.contact?.pushName || 'Unknown'}</div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">{inv.contact?.phoneNumber}</div>
                          </td>
                          <td className="p-3 font-bold text-foreground">${inv.totalAmount.toFixed(2)}</td>
                          <td className="p-3">
                            {inv.status === 'PAID' ? (
                              <span className="badge bg-emerald-500/10 text-emerald-400">Paid</span>
                            ) : (
                              <span className="badge bg-yellow-500/10 text-yellow-500">Unpaid</span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            {inv.status !== 'PAID' && (
                              <button
                                onClick={() => handlePayInvoice(inv.id)}
                                className="btn-primary py-1 px-2.5 text-[10px] gap-1"
                              >
                                <CreditCard className="w-3 h-3" />
                                Pay
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : quotations.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-10">No quotation records.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 font-semibold text-muted-foreground text-[10px] tracking-wider uppercase">
                      <th className="p-3">Quotation #</th>
                      <th className="p-3">Contact</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {quotations.map(q => (
                      <tr key={q.id} className="hover:bg-muted/15 transition-colors">
                        <td className="p-3 font-mono font-bold text-foreground">{q.quotationNumber}</td>
                        <td className="p-3">
                          <div className="font-semibold text-foreground">{q.contact?.name || q.contact?.pushName || 'Unknown'}</div>
                          <div className="text-[10px] text-muted-foreground mt-0.5">{q.contact?.phoneNumber}</div>
                        </td>
                        <td className="p-3 font-bold text-foreground">${q.totalAmount.toFixed(2)}</td>
                        <td className="p-3">
                          {q.status === 'ACCEPTED' ? (
                            <span className="badge bg-emerald-500/10 text-emerald-400">Accepted</span>
                          ) : q.status === 'REJECTED' ? (
                            <span className="badge bg-destructive/10 text-destructive">Rejected</span>
                          ) : (
                            <span className="badge bg-muted text-muted-foreground">Draft</span>
                          )}
                        </td>
                        <td className="p-3 text-right space-x-1">
                          {q.status === 'DRAFT' && (
                            <>
                              <button
                                onClick={() => handleAcceptQuotation(q.id)}
                                className="btn-secondary py-0.5 px-2 text-[10px]"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleRejectQuotation(q.id)}
                                className="btn-ghost text-destructive py-0.5 px-2 text-[10px]"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Doc Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass w-full max-w-lg rounded-2xl border border-primary/20 shadow-2xl p-6 relative animate-fade-in text-sm space-y-4">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-foreground text-base">
              Generate {modalType === 'invoice' ? 'Invoice' : 'Quotation'}
            </h3>

            <form onSubmit={handleCreateDoc} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">CRM Customer</label>
                  <select
                    value={contactId}
                    onChange={e => setContactId(e.target.value)}
                    className="input-field text-xs"
                    required
                  >
                    <option value="" disabled>Select...</option>
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name || c.pushName || c.phoneNumber} ({c.phoneNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">Document Number</label>
                  <input
                    type="text"
                    value={docNumber}
                    onChange={e => setDocNumber(e.target.value)}
                    className="input-field font-mono"
                    required
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <div className="flex justify-between items-center border-b border-border pb-1">
                  <span className="text-xs font-semibold text-foreground">Line Items</span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-primary hover:text-primary/80 text-xs font-medium inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Row
                  </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Description..."
                        value={item.desc}
                        onChange={e => handleItemChange(idx, 'desc', e.target.value)}
                        className="input-field flex-1 text-xs"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Qty"
                        value={item.qty}
                        onChange={e => handleItemChange(idx, 'qty', parseInt(e.target.value) || 1)}
                        className="input-field w-16 text-xs text-center"
                        min="1"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Price"
                        value={item.price}
                        onChange={e => handleItemChange(idx, 'price', parseFloat(e.target.value) || 0)}
                        className="input-field w-24 text-xs text-right"
                        min="0"
                        step="0.01"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(idx)}
                        disabled={items.length === 1}
                        className="text-muted-foreground hover:text-destructive p-1.5 disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-border">
                <span className="text-xs font-semibold text-muted-foreground">Total Estimate:</span>
                <span className="text-base font-bold text-foreground">
                  ${items.reduce((sum, item) => sum + (item.qty * item.price), 0).toFixed(2)}
                </span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={savingDoc}
                  className="btn-primary flex-1 justify-center text-xs"
                >
                  {savingDoc ? <Loader2 className="w-4 h-4 animate-spin" /> : `Create ${modalType === 'invoice' ? 'Invoice' : 'Quotation'}`}
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-ghost flex-1 justify-center border border-border text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
