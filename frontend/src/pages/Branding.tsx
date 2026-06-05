import { useEffect, useState } from 'react'
import { brandingApi } from '../services/api'
import { Save, Check, Loader2, Sparkles, User, Briefcase, Bot } from 'lucide-react'

export default function Branding() {
  const [branding, setBranding] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    brandingApi.getBranding().then(setBranding)
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await brandingApi.saveBranding(branding)
      setBranding(res)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (key: string, val: string) => {
    setBranding(prev => ({ ...prev, [key]: val }))
  }

  if (Object.keys(branding).length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Branding & Identity</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure your business details and bot personality</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Saved!' : 'Save Branding'}
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Owner Details */}
        <div className="glass rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <User className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Owner Details</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Owner Name</label>
              <input
                type="text"
                value={branding.ownerName || ''}
                onChange={e => handleChange('ownerName', e.target.value)}
                className="input-field"
                placeholder="e.g. Atharv Hatwar"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Email Address</label>
              <input
                type="email"
                value={branding.email || ''}
                onChange={e => handleChange('email', e.target.value)}
                className="input-field"
                placeholder="e.g. owner@example.com"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Phone Number</label>
              <input
                type="text"
                value={branding.phone || ''}
                onChange={e => handleChange('phone', e.target.value)}
                className="input-field"
                placeholder="e.g. +91 95116 23949"
              />
            </div>
          </div>
        </div>

        {/* Business Details */}
        <div className="glass rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Briefcase className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Business Profile</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Business Name</label>
              <input
                type="text"
                value={branding.businessName || ''}
                onChange={e => handleChange('businessName', e.target.value)}
                className="input-field"
                placeholder="e.g. WhatsApp AI Hub"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Business Category</label>
              <input
                type="text"
                value={branding.businessCategory || ''}
                onChange={e => handleChange('businessCategory', e.target.value)}
                className="input-field"
                placeholder="e.g. Software & Tech"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Website URL</label>
              <input
                type="text"
                value={branding.website || ''}
                onChange={e => handleChange('website', e.target.value)}
                className="input-field"
                placeholder="e.g. http://localhost:5173"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Address / Location</label>
              <input
                type="text"
                value={branding.address || ''}
                onChange={e => handleChange('address', e.target.value)}
                className="input-field"
                placeholder="e.g. Localhost"
              />
            </div>
          </div>
        </div>

        {/* Business Description */}
        <div className="glass rounded-2xl p-5 space-y-4 md:col-span-2">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Business Description</h3>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Description / Services Overview</label>
            <textarea
              rows={3}
              value={branding.businessDescription || ''}
              onChange={e => handleChange('businessDescription', e.target.value)}
              className="input-field resize-none"
              placeholder="Brief overview of what your business does..."
            />
          </div>
        </div>

        {/* Bot Customization */}
        <div className="glass rounded-2xl p-5 space-y-4 md:col-span-2">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Bot className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Bot Customization</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Bot Display Name</label>
              <input
                type="text"
                value={branding.botName || ''}
                onChange={e => handleChange('botName', e.target.value)}
                className="input-field"
                placeholder="e.g. Atharv AI Assistant"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Welcome Message</label>
              <input
                type="text"
                value={branding.welcomeMessage || ''}
                onChange={e => handleChange('welcomeMessage', e.target.value)}
                className="input-field"
                placeholder="e.g. Hello! Welcome to WhatsApp AI Hub!"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-muted-foreground block mb-1">Bot Personality & Instructions</label>
              <textarea
                rows={4}
                value={branding.botPersonality || ''}
                onChange={e => handleChange('botPersonality', e.target.value)}
                className="input-field resize-none"
                placeholder="Describe how the assistant should speak, tone of voice, etc."
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
