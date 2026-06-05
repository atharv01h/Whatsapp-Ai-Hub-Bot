import { useEffect, useRef, useState } from 'react'
import { knowledgeApi } from '../services/api'
import { Document } from '../types'
import { cn, formatBytes, formatRelative } from '../lib/utils'
import { Upload, FileText, Trash2, Search, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react'

export default function KnowledgeBase() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [uploading, setUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResult, setSearchResult] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadDocs()
    const interval = setInterval(loadDocs, 5000)
    return () => clearInterval(interval)
  }, [])

  async function loadDocs() {
    const docs = await knowledgeApi.getAll()
    setDocuments(docs)
  }

  async function handleUpload(files: FileList | null) {
    if (!files?.length) return
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        await knowledgeApi.upload(file)
      }
      await loadDocs()
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(id: number) {
    await knowledgeApi.delete(id)
    setDocuments((d) => d.filter((doc) => doc.id !== id))
  }

  async function handleSearch() {
    if (!searchQuery.trim()) return
    setSearching(true)
    try {
      const result = await knowledgeApi.search(searchQuery, 3)
      setSearchResult(result)
    } finally {
      setSearching(false)
    }
  }

  const statusIcon = (status: Document['status']) => ({
    READY: <CheckCircle className="w-4 h-4 text-success" />,
    PROCESSING: <Loader2 className="w-4 h-4 text-warning animate-spin" />,
    FAILED: <XCircle className="w-4 h-4 text-destructive" />,
  }[status])

  const fileTypeIcon = (type: string) => {
    const icons: Record<string, string> = { pdf: '📄', docx: '📝', doc: '📝', txt: '📃', md: '📋', markdown: '📋' }
    return icons[type.toLowerCase()] || '📁'
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Knowledge Base</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Upload documents to enhance AI responses with your own knowledge (RAG)
          </p>
        </div>
      </div>

      {/* Upload Zone */}
      <div
        className={cn(
          'border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer',
          dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50',
          uploading && 'opacity-50 pointer-events-none'
        )}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files) }}
      >
        <input
          ref={fileRef}
          type="file"
          multiple
          accept=".pdf,.docx,.doc,.txt,.md,.markdown"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
        {uploading ? (
          <Loader2 className="w-10 h-10 text-primary mx-auto mb-3 animate-spin" />
        ) : (
          <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
        )}
        <p className="font-medium text-foreground">
          {uploading ? 'Uploading and processing...' : 'Drop files here or click to upload'}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          Supported: PDF, DOCX, TXT, Markdown (max 100MB)
        </p>
      </div>

      {/* RAG Search Test */}
      <div className="glass rounded-xl p-5">
        <h3 className="font-medium text-foreground mb-3">Test Knowledge Base Search</h3>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter a query to test RAG retrieval..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="input-field flex-1"
          />
          <button onClick={handleSearch} disabled={searching} className="btn-primary">
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Search
          </button>
        </div>
        {searchResult && (
          <div className="mt-4 p-4 bg-muted/50 rounded-lg">
            <p className="text-xs font-medium text-muted-foreground mb-2">Retrieved Context:</p>
            <pre className="text-xs text-foreground whitespace-pre-wrap font-mono leading-relaxed max-h-48 overflow-y-auto">
              {searchResult || 'No relevant context found'}
            </pre>
          </div>
        )}
      </div>

      {/* Documents List */}
      <div>
        <h3 className="font-medium text-foreground mb-3">Documents ({documents.length})</h3>
        {documents.length === 0 ? (
          <div className="glass rounded-xl p-10 text-center text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No documents uploaded yet</p>
            <p className="text-xs mt-1">Upload documents to build your knowledge base</p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div key={doc.id} className="glass rounded-xl p-4 flex items-center gap-4">
                <span className="text-2xl">{fileTypeIcon(doc.fileType)}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm text-foreground truncate">{doc.originalFilename}</p>
                    {statusIcon(doc.status)}
                    <span className={cn('badge',
                      doc.status === 'READY' ? 'badge-green' :
                      doc.status === 'PROCESSING' ? 'badge-yellow' : 'badge-red'
                    )}>
                      {doc.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                    <span>{formatBytes(doc.fileSize)}</span>
                    <span>·</span>
                    <span>{doc.chunkCount} chunks</span>
                    <span>·</span>
                    <span>{formatRelative(doc.createdAt)}</span>
                  </div>
                  {doc.errorMessage && (
                    <p className="text-xs text-destructive mt-1">{doc.errorMessage}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="btn-ghost text-destructive hover:text-destructive hover:bg-destructive/10 p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
