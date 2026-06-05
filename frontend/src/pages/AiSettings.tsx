import { useEffect, useState } from 'react'
import { settingsApi } from '../services/api'
import type { AiSettings, AiModel, Provider, OpenRouterModel } from '../types'
import { cn, formatNumber } from '../lib/utils'
import {
  Save, RefreshCw, Eye, EyeOff, Bot, Zap, Settings2,
  Star, AlertTriangle, Search, ChevronDown, Check, Loader2
} from 'lucide-react'

const PROVIDERS = [
  { id: 'openrouter', label: 'OpenRouter', url: 'https://openrouter.ai/keys', recommended: true },
  { id: 'openai', label: 'OpenAI', url: 'https://platform.openai.com/api-keys' },
  { id: 'anthropic', label: 'Anthropic Claude', url: 'https://console.anthropic.com/' },
  { id: 'google', label: 'Google Gemini', url: 'https://aistudio.google.com/apikey' },
  { id: 'deepseek', label: 'DeepSeek', url: 'https://platform.deepseek.com/api_keys' },
  { id: 'grok', label: 'xAI Grok', url: 'https://console.x.ai/' },
  { id: 'nvidia', label: 'NVIDIA NIM', url: 'https://build.nvidia.com/' },
  { id: 'custom', label: 'Custom OpenAI Compatible', url: '' },
]

export default function AiSettings() {
  const [settings, setSettings] = useState<AiSettings | null>(null)
  const [models, setModels] = useState<AiModel[]>([])
  const [providers, setProviders] = useState<Provider[]>([])
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({})
  const [openRouterModels, setOpenRouterModels] = useState<OpenRouterModel[]>([])
  const [orSearch, setOrSearch] = useState('')
  const [loadingOr, setLoadingOr] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState<'general' | 'models' | 'prompt' | 'providers'>('general')

  useEffect(() => {
    load()
  }, [])

  async function load() {
    const [s, m, p] = await Promise.all([
      settingsApi.getAi(),
      settingsApi.getModels(),
      settingsApi.getProviders(),
    ])
    setSettings(s)
    setModels(m)
    setProviders(p)
    // Pre-fill api keys from providers
    const keys: Record<string, string> = {}
    p.forEach((pr: Provider) => { if (pr.apiKey) keys[pr.name] = pr.apiKey })
    setApiKeys(keys)
  }

  async function handleSave() {
    if (!settings) return
    setSaving(true)
    try {
      await settingsApi.saveAi(settings)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveKey(providerName: string) {
    await settingsApi.saveApiKey(providerName, apiKeys[providerName] || '')
  }

  async function handleActivateProvider(name: string) {
    await settingsApi.activateProvider(name)
    setSettings((s) => s ? { ...s, provider: name } : s)
    await load()
  }

  async function handleSetPrimary(modelId: string) {
    await settingsApi.setPrimaryModel(modelId)
    setSettings((s) => s ? { ...s, model: modelId } : s)
    setModels((m) => m.map((x) => ({ ...x, isPrimary: x.modelId === modelId })))
  }

  async function handleSetFallback(modelId: string) {
    await settingsApi.setFallbackModel(modelId)
    setSettings((s) => s ? { ...s, fallbackModel: modelId } : s)
    setModels((m) => m.map((x) => ({ ...x, isFallback: x.modelId === modelId })))
  }

  async function loadOpenRouterModels() {
    setLoadingOr(true)
    try {
      const data = await settingsApi.getOpenRouterModels()
      setOpenRouterModels(data)
    } finally {
      setLoadingOr(false)
    }
  }

  const filteredOrModels = openRouterModels.filter((m) =>
    m.name.toLowerCase().includes(orSearch.toLowerCase()) ||
    m.id.toLowerCase().includes(orSearch.toLowerCase())
  )

  if (!settings) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
    </div>
  )

  const tabs = [
    { id: 'general', label: 'General', icon: Settings2 },
    { id: 'models', label: 'Models', icon: Bot },
    { id: 'prompt', label: 'System Prompt', icon: Zap },
    { id: 'providers', label: 'Providers & Keys', icon: Star },
  ] as const

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure your AI providers, models, and behavior</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>

      {/* Global AI Toggle */}
      <div className="glass rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="font-medium text-foreground">AI Auto-Reply</p>
          <p className="text-xs text-muted-foreground mt-0.5">When enabled, AI will automatically reply to all incoming messages</p>
        </div>
        <button
          onClick={() => setSettings((s) => s ? { ...s, aiEnabled: !s.aiEnabled } : s)}
          className={cn(
            'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
            settings.aiEnabled ? 'bg-success' : 'bg-muted'
          )}
        >
          <span className={cn(
            'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
            settings.aiEnabled ? 'translate-x-6' : 'translate-x-1'
          )} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-muted rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.id
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="glass rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Active Provider</label>
              <select
                value={settings.provider}
                onChange={(e) => setSettings((s) => s ? { ...s, provider: e.target.value } : s)}
                className="input-field"
              >
                {PROVIDERS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}{p.recommended ? ' (Recommended)' : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Primary Model</label>
              <input
                type="text"
                value={settings.model}
                onChange={(e) => setSettings((s) => s ? { ...s, model: e.target.value } : s)}
                className="input-field"
                placeholder="e.g. openai/gpt-4o"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Fallback Model</label>
              <input
                type="text"
                value={settings.fallbackModel}
                onChange={(e) => setSettings((s) => s ? { ...s, fallbackModel: e.target.value } : s)}
                className="input-field"
                placeholder="e.g. openai/gpt-4o-mini"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">
                Temperature: {settings.temperature}
              </label>
              <input
                type="range" min="0" max="2" step="0.1"
                value={settings.temperature}
                onChange={(e) => setSettings((s) => s ? { ...s, temperature: parseFloat(e.target.value) } : s)}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Precise (0)</span><span>Creative (2)</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Max Tokens</label>
              <input
                type="number" min="64" max="32000"
                value={settings.maxTokens}
                onChange={(e) => setSettings((s) => s ? { ...s, maxTokens: parseInt(e.target.value) } : s)}
                className="input-field"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Memory Size (messages)</label>
              <select
                value={settings.memorySize}
                onChange={(e) => setSettings((s) => s ? { ...s, memorySize: parseInt(e.target.value) } : s)}
                className="input-field"
              >
                <option value={10}>Last 10 messages</option>
                <option value={20}>Last 20 messages</option>
                <option value={50}>Last 50 messages</option>
                <option value={100}>Last 100 messages</option>
                <option value={9999}>Entire conversation</option>
              </select>
            </div>
          </div>

          {/* Feature Toggles */}
          <div className="border-t border-border pt-5 space-y-3">
            <h4 className="font-medium text-sm text-foreground">Features</h4>
            {[
              { key: 'ragEnabled', label: 'Knowledge Base (RAG)', desc: 'Use uploaded documents to enhance responses' },
              { key: 'voiceEnabled', label: 'Voice Messages', desc: 'Process incoming voice notes with speech-to-text' },
              { key: 'imageEnabled', label: 'Image Analysis', desc: 'Analyze incoming images and generate responses' },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
                <button
                  onClick={() => setSettings((s: any) => s ? { ...s, [key]: !s[key] } : s)}
                  className={cn(
                    'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
                    (settings as any)[key] ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <span className={cn(
                    'inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform',
                    (settings as any)[key] ? 'translate-x-4' : 'translate-x-1'
                  )} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Models Tab */}
      {activeTab === 'models' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-foreground">Available Models</h3>
            <button onClick={loadOpenRouterModels} disabled={loadingOr} className="btn-secondary text-xs">
              {loadingOr ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              Fetch OpenRouter Models
            </button>
          </div>

          {/* Local Models */}
          <div className="space-y-2">
            {models.map((model) => (
              <div key={model.id} className={cn(
                'glass rounded-xl p-4 flex items-center justify-between',
                model.isPrimary && 'border-primary/30'
              )}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-foreground">{model.name}</span>
                    {model.isPrimary && <span className="badge badge-green">Primary</span>}
                    {model.isFallback && <span className="badge badge-yellow">Fallback</span>}
                    {model.supportsVision && <span className="badge badge-blue">Vision</span>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{model.modelId}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    {model.contextWindow && <span>Context: {formatNumber(model.contextWindow)}</span>}
                    {model.inputPricePerMillion && (
                      <span>In: ${model.inputPricePerMillion}/M | Out: ${model.outputPricePerMillion}/M</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => handleSetPrimary(model.modelId)}
                    disabled={model.isPrimary}
                    className={cn('text-xs px-2.5 py-1 rounded-md transition-all',
                      model.isPrimary ? 'bg-success/15 text-success cursor-default' : 'btn-ghost')}
                  >
                    {model.isPrimary ? '✓ Primary' : 'Set Primary'}
                  </button>
                  <button
                    onClick={() => handleSetFallback(model.modelId)}
                    disabled={model.isFallback}
                    className={cn('text-xs px-2.5 py-1 rounded-md transition-all',
                      model.isFallback ? 'bg-warning/15 text-warning cursor-default' : 'btn-ghost')}
                  >
                    {model.isFallback ? '✓ Fallback' : 'Set Fallback'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* OpenRouter Models */}
          {openRouterModels.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <h4 className="font-medium text-sm text-foreground">OpenRouter Models ({openRouterModels.length})</h4>
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search models..."
                    value={orSearch}
                    onChange={(e) => setOrSearch(e.target.value)}
                    className="input-field pl-8 h-8 text-xs"
                  />
                </div>
              </div>
              <div className="max-h-96 overflow-y-auto space-y-1.5">
                {filteredOrModels.slice(0, 50).map((model) => (
                  <div key={model.id} className="flex items-center justify-between p-3 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{model.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                        <span className="font-mono">{model.id}</span>
                        <span>·</span>
                        <span>Context: {formatNumber(model.contextLength)}</span>
                        {model.inputPrice && <span>· In: ${model.inputPrice}/tk</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleSetPrimary(model.id)}
                      className="btn-ghost text-xs ml-3 flex-shrink-0"
                    >
                      Use
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* System Prompt Tab */}
      {activeTab === 'prompt' && (
        <div className="glass rounded-xl p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">System Prompt</label>
            <p className="text-xs text-muted-foreground mb-3">
              This prompt is sent to the AI before every conversation. Define the AI's personality and behavior.
            </p>
            <textarea
              rows={12}
              value={settings.systemPrompt}
              onChange={(e) => setSettings((s) => s ? { ...s, systemPrompt: e.target.value } : s)}
              className="input-field font-mono text-sm resize-none"
              placeholder="You are a helpful AI assistant..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              'You are a helpful AI assistant. Be concise, friendly, and helpful.',
              'You are a Java Interview Coach. Help candidates prepare for Java backend interviews.',
              'You are a Bhagavad Gita Guide. Share wisdom from the Gita with compassion.',
              'You are a Customer Support Agent. Be professional, empathetic, and solution-focused.',
            ].map((template) => (
              <button
                key={template}
                onClick={() => setSettings((s) => s ? { ...s, systemPrompt: template } : s)}
                className="text-left p-3 rounded-lg border border-border hover:border-primary/40 text-xs text-muted-foreground hover:text-foreground transition-all"
              >
                {template.slice(0, 80)}...
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Providers Tab */}
      {activeTab === 'providers' && (
        <div className="space-y-3">
          {PROVIDERS.map((prov) => {
            const dbProvider = providers.find((p) => p.name === prov.id)
            const isActive = settings.provider === prov.id
            return (
              <div key={prov.id} className={cn(
                'glass rounded-xl p-5',
                isActive && 'border-primary/30'
              )}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{prov.label}</span>
                    {prov.recommended && <span className="badge badge-green">Recommended</span>}
                    {isActive && <span className="badge badge-blue">Active</span>}
                  </div>
                  <button
                    onClick={() => handleActivateProvider(prov.id)}
                    disabled={isActive}
                    className={isActive ? 'btn-ghost opacity-50 cursor-default' : 'btn-secondary text-xs'}
                  >
                    {isActive ? '✓ Active' : 'Activate'}
                  </button>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showKeys[prov.id] ? 'text' : 'password'}
                      placeholder={`Enter ${prov.label} API key`}
                      value={apiKeys[prov.id] || ''}
                      onChange={(e) => setApiKeys((k) => ({ ...k, [prov.id]: e.target.value }))}
                      className="input-field pr-9 font-mono text-sm"
                    />
                    <button
                      onClick={() => setShowKeys((s) => ({ ...s, [prov.id]: !s[prov.id] }))}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showKeys[prov.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <button onClick={() => handleSaveKey(prov.id)} className="btn-primary text-xs px-3">
                    <Save className="w-3 h-3" />
                    Save
                  </button>
                  {prov.url && (
                    <a href={prov.url} target="_blank" rel="noreferrer" className="btn-ghost text-xs">
                      Get Key
                    </a>
                  )}
                </div>
                {(prov.id === 'custom' || prov.id === 'nvidia') && (
                  <input
                    type="text"
                    placeholder={prov.id === 'nvidia' ? "Base URL (default: https://integrate.api.nvidia.com/v1)" : "Base URL (e.g. http://localhost:11434/v1)"}
                    className="input-field mt-2 text-sm font-mono text-xs"
                    value={settings.baseUrl || ''}
                    onChange={(e) => setSettings((s) => s ? { ...s, baseUrl: e.target.value } : s)}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
