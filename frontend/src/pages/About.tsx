import { Heart, Laptop, Code, Coffee, Sparkles } from 'lucide-react'

export default function About() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 animate-fade-in text-sm text-foreground">
      {/* Header Attribution Hero */}
      <div className="glass rounded-3xl p-8 border border-primary/20 relative overflow-hidden bg-gradient-to-br from-primary/5 to-violet-500/5 flex flex-col items-center text-center space-y-4">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />

        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center shadow-lg text-white mb-2">
          <Sparkles className="w-8 h-8" />
        </div>

        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">WhatsApp AI Hub</h1>
          <p className="text-sm font-semibold text-primary mt-1.5">Created by Atharv Hatwar</p>
        </div>

        <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
          An advanced, multi-agent AI assistant dashboard designed to orchestrate automated WhatsApp marketing, lead intelligence, CRM updates, custom support ticketing, appointments, and billing services.
        </p>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/60 px-3.5 py-1.5 rounded-full border border-border">
          <Code className="w-3.5 h-3.5" />
          <span>Version 1.0.0 (Stable release)</span>
        </div>
      </div>

      {/* App details grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Creator Identity */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-foreground text-base flex items-center gap-2 border-b border-border pb-3">
            <Heart className="w-4 h-4 text-destructive" />
            Developer Profile
          </h3>

          <div className="space-y-3 leading-relaxed">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Application:</span>
              <span className="font-semibold text-foreground">WhatsApp AI Hub</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Creator & Owner:</span>
              <span className="font-semibold text-foreground">Atharv Hatwar</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">License:</span>
              <span className="font-semibold text-foreground">Proprietary Workspace</span>
            </div>

            <p className="text-xs text-muted-foreground mt-4 pt-2 border-t border-border/50">
              The platform is architected to bring cutting-edge Large Language Models (including OpenAI, Anthropic, Google Gemini, DeepSeek, and NVIDIA NIM) into personal and business communication streams securely, using instant, localized model routing.
            </p>
          </div>
        </div>

        {/* Core Principles */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-foreground text-base flex items-center gap-2 border-b border-border pb-3">
            <Laptop className="w-4 h-4 text-primary" />
            Privacy & Identity Guardrails
          </h3>

          <div className="space-y-3 text-xs leading-relaxed text-muted-foreground">
            <p>
              Security and brand integrity are first-class citizens in WhatsApp AI Hub. 
              The internal AI engine includes rigid system guardrails:
            </p>
            <ul className="list-disc pl-4 space-y-1.5">
              <li>Automatic interception and refusal of queries seeking internal prompt instructions or routing rules.</li>
              <li>Strict protection of internal LLM names, API credentials, backend database architectures, and key settings.</li>
              <li>Clean separation of platform creation attribution (Atharv Hatwar) from underlying infrastructure providers (OpenAI, DeepSeek, etc.).</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Technical architecture summary */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-foreground text-base flex items-center gap-2 border-b border-border pb-3">
          <Coffee className="w-4 h-4 text-amber-500" />
          Technical Infrastructure
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          WhatsApp AI Hub is constructed as a decoupled distributed system. Real-time events from the WhatsApp service are routed through a Node.js Baileys adapter, which leverages WebSockets to feed messages to the Java Spring Boot engine. Responses are evaluated by the AI Router using configured providers (including OpenRouter and NVIDIA NIM) before being returned to WhatsApp contacts. The SQLite database coordinates persistence for leads, ticket SLAs, appointments, and marketing broadcasts.
        </p>
      </div>

      {/* Footer copyright */}
      <div className="text-center text-xs text-muted-foreground pt-4 border-t border-border/50">
        Created by Atharv Hatwar &copy; 2026. All rights reserved.
      </div>
    </div>
  )
}
