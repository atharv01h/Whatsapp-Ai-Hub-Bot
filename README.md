# WhatsApp AI Hub 🤖

A production-grade, **local desktop-style WhatsApp AI platform**. Connect WhatsApp, add an AI API key, and your WhatsApp will automatically reply to messages using state-of-the-art AI models.

**No login. No signup. No SaaS. Runs entirely on your machine.**

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Java | 21+ |
| Maven | 3.9+ |
| Node.js | 18+ |

### Step 1 — Start Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
```

Runs on: `http://localhost:8080`

### Step 2 — Start WhatsApp Service (Baileys)

```bash
cd whatsapp-service
npm install
npm start
```

Runs on: `http://localhost:3001`

### Step 3 — Start Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Runs on: `http://localhost:5173`

---

## 📱 Setup Guide

1. **Open** `http://localhost:5173` in your browser
2. **See QR Code** on the Dashboard — it auto-appears
3. **Scan QR** with WhatsApp → Linked Devices → Link a Device
4. **Go to AI Settings** → Enter your API key → Select provider
5. **Start chatting!** WhatsApp messages now get AI responses

---

## 🧠 AI Providers

| Provider | Get API Key |
|----------|-------------|
| **OpenRouter** (Recommended) | https://openrouter.ai/keys |
| OpenAI | https://platform.openai.com/api-keys |
| Anthropic Claude | https://console.anthropic.com/ |
| Google Gemini | https://aistudio.google.com/apikey |
| DeepSeek | https://platform.deepseek.com/api_keys |
| xAI Grok | https://console.x.ai/ |
| Custom OpenAI Compatible | Any local/cloud endpoint |

> **OpenRouter is recommended** — one API key for 100+ models including GPT-4o, Claude, Gemini, Llama, etc.

---

## 💬 WhatsApp Commands

Send these in any WhatsApp chat:

| Command | Description |
|---------|-------------|
| `/help` | Show all commands |
| `/models` | List available models |
| `/model <id>` | Switch model (e.g. `/model google/gemini-2.5-flash`) |
| `/provider <name>` | Switch provider |
| `/ai on` | Enable AI auto-reply |
| `/ai off` | Disable AI auto-reply |
| `/status` | Show current AI status |
| `/clear` | Clear conversation memory |

---

## 🏗️ Architecture

```
whatsapp-ai-hub/
├── backend/                     # Spring Boot 3 + Java 21
│   └── src/main/java/com/whatsapp/aihub/
│       ├── ai/                  # AI provider abstraction
│       │   ├── AiProvider.java          (interface)
│       │   ├── AiProviderService.java   (orchestration)
│       │   ├── OpenAiCompatibleProvider.java
│       │   ├── AnthropicProvider.java
│       │   └── GeminiProvider.java
│       ├── rag/                 # RAG pipeline (LangChain4j)
│       │   └── RagService.java
│       ├── controller/          # REST endpoints
│       ├── service/             # Business logic
│       ├── repository/          # Spring Data JPA
│       ├── entity/              # JPA entities
│       ├── dto/                 # Data transfer objects
│       ├── config/              # Spring config
│       ├── exception/           # Error handling
│       └── websocket/           # STOMP WebSocket
│
├── whatsapp-service/            # Node.js + Baileys
│   └── src/index.js             # QR, connect, forward messages
│
└── frontend/                    # React + Vite + TS
    └── src/
        ├── pages/               # Dashboard, Chats, Settings...
        ├── components/          # Sidebar, UI components
        ├── store/               # Zustand state
        ├── services/            # API + WebSocket clients
        ├── types/               # TypeScript interfaces
        └── lib/                 # Utilities
```

---

## 🗄️ Database Schema (SQLite)

Stored at `backend/data/whatsapp_ai_hub.db`

| Table | Purpose |
|-------|---------|
| `settings` | Key-value configuration store |
| `providers` | AI provider config + API keys |
| `models` | Available AI models |
| `contacts` | WhatsApp contacts (extended with CRM fields) |
| `chat_sessions` | Chat sessions |
| `messages` | All messages (in/out) |
| `documents` | Knowledge base files |
| `document_chunks` | Chunked document text + embeddings |
| `logs` | Structured application logs |
| `analytics` | Daily usage statistics |
| `support_tickets` | Support tickets with priority and status |
| `broadcast_campaigns` | Broadcast campaign configurations and analytics |
| `appointments` | Booked consulting and support appointments |
| `invoices` | Customer invoices generated for billing |
| `quotations` | Customer quotations generated for billing |

---

## 🔧 Features

- ✅ **QR Code Authentication** — Auto-generates, auto-reconnects
- ✅ **Session Persistence** — No re-scan needed after restart
- ✅ **8 AI Providers** — OpenRouter, OpenAI, Claude, Gemini, DeepSeek, Grok, NVIDIA NIM, Custom
- ✅ **Model Switching** — Live, no restart required
- ✅ **AI Router** — Automatic intent-based model routing (Coding, Reasoning, Vision, Support, General)
- ✅ **AI Playground** — Compare multiple models side-by-side in real-time
- ✅ **Business Suite** — CRM contact segmentation, Kanban Sales Pipeline, Support Tickets, Appointments booking slot grid, Broadcast Campaigns, and Invoice/Quotation Generator
- ✅ **Creator Attribution** — Embedded creator attribution to Atharv Hatwar with security guardrails protecting system configuration details
- ✅ **Primary + Fallback Models** — Automatic failover
- ✅ **RAG Knowledge Base** — Upload PDFs, DOCX, TXT, Markdown
- ✅ **Conversation Memory** — Configurable history window
- ✅ **System Prompts** — Per-session or global
- ✅ **Analytics Dashboard** — Charts with daily stats
- ✅ **Real-time Logs** — WebSocket-streamed log viewer
- ✅ **WhatsApp Commands** — Control AI from WhatsApp
- ✅ **Dark/Light Mode**
- ✅ **No Auth Required** — Local desktop app

---

## 📊 Tech Stack

**Backend:** Java 21 · Spring Boot 3 · Spring Data JPA · Hibernate · SQLite · LangChain4j · WebSocket (STOMP) · OkHttp

**WhatsApp:** Node.js · Baileys · Express

**Frontend:** React 18 · Vite · TypeScript · TailwindCSS · Zustand · Recharts · STOMP/SockJS

---

## 🔐 Security

- All data is stored **locally** in SQLite (`backend/data/`)
- API keys are stored in SQLite, never sent to third parties except the selected AI provider
- No telemetry, no analytics, no external services except AI providers

---

## License

MIT — Free to use, modify, and distribute.
