import { useState, useEffect } from 'react'
import { settingsApi, playgroundApi } from '../services/api'
import { AiModel, CompareResult } from '../types'
import { Loader2, Send, Check, Sparkles } from 'lucide-react'
import { cn } from '../lib/utils'

export default function Playground() {
  const [models, setModels] = useState<AiModel[]>([])
  const [selectedModels, setSelectedModels] = useState<string[]>([])
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<CompareResult[]>([])

  useEffect(() => {
    settingsApi.getModels().then(setModels)
  }, [])

  const handleToggleModel = (id: string) => {
    setSelectedModels(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    )
  }

  const handleCompare = async () => {
    if (!prompt.trim() || selectedModels.length === 0) return
    setLoading(true)
    setResults([])
    try {
      const res = await playgroundApi.compareModels(prompt, selectedModels)
      setResults(res)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Playground</h1>
          <p className="text-sm text-muted-foreground mt-1">Compare multiple AI models side-by-side in real-time</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Model Selection Panel */}
        <div className="glass rounded-2xl p-5 space-y-4 lg:col-span-1">
          <h3 className="font-semibold text-foreground text-sm">Select Models</h3>
          <div className="space-y-1.5 max-h-[400px] overflow-y-auto">
            {models.map(m => {
              const isSelected = selectedModels.includes(m.modelId)
              return (
                <button
                  key={m.modelId}
                  onClick={() => handleToggleModel(m.modelId)}
                  className={cn(
                    'w-full flex items-center justify-between p-2.5 rounded-lg text-left text-xs font-medium border transition-all',
                    isSelected
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                  )}
                >
                  <div className="truncate pr-2">
                    <p className="font-semibold truncate">{m.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{m.providerName}</p>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
                </button>
              )
            })}
          </div>
        </div>

        {/* Input & Output Panels */}
        <div className="lg:col-span-3 space-y-5">
          {/* Prompt Input */}
          <div className="glass rounded-2xl p-5 space-y-3">
            <h3 className="font-semibold text-foreground text-sm">Enter Prompt</h3>
            <div className="flex gap-2">
              <textarea
                rows={3}
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Ask something to compare the models... (e.g. Write a quicksort function in Java)"
                className="input-field resize-none font-sans"
              />
              <button
                onClick={handleCompare}
                disabled={loading || !prompt.trim() || selectedModels.length === 0}
                className="btn-primary px-5 h-fit self-end"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Run
              </button>
            </div>
          </div>

          {/* Results Side-by-Side */}
          {results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map(r => (
                <div key={r.modelId} className="glass rounded-2xl p-5 space-y-3 border border-border/80 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <div>
                        <h4 className="font-bold text-foreground text-sm">{r.modelName}</h4>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{r.provider}</p>
                      </div>
                      <Sparkles className="w-4 h-4 text-primary" />
                    </div>

                    <div className="mt-3 text-xs text-foreground leading-relaxed whitespace-pre-wrap font-sans max-h-60 overflow-y-auto bg-muted/30 p-3 rounded-lg border border-border/50">
                      {r.response}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-muted-foreground border-t border-border pt-3 mt-2">
                    <span>Latency: <b>{r.responseTimeMs}ms</b></span>
                    <span>Tokens: <b>{r.tokensUsed}</b></span>
                    <span>Cost: <b>${r.estimatedCost.toFixed(5)}</b></span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {loading && results.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
              <p className="text-sm">Querying selected models in parallel...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
