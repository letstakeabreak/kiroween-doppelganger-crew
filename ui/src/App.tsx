import { useAppApi, useChatLauncher } from '@kirocrew/app-sdk'
import { Badge, Btn, Card, CardTitle, EmptyState, Input, PageHeader, StatCard } from '@kirocrew/app-sdk/ui'
import { useState } from 'react'

const API = '/apps/doppelganger-crew/api'

type SymbolRow = { symbol: string; status: string; definedAt: { file: string; line: number; kind: string }[] }
type CitationRow = { citation: string; status: string; nearby: string[] }
type CheckResponse = {
  error?: string
  repo?: { fileCount: number; definitionCount: number; parseErrors: number; truncated: boolean }
  result?: { claims: number; verified: number; ghosts: number; drifted: number; symbols: SymbolRow[]; citations: CitationRow[] }
}

const tone: Record<string, string> = { verified: 'ok', drifted: 'warn', ghost: 'err' }
const label: Record<string, string> = { verified: 'Matches source', drifted: 'Wrong line', ghost: 'Not in repo' }

export default function DoppelgangerCrew() {
  const api = useAppApi()
  const launchChat = useChatLauncher()
  const [path, setPath] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [data, setData] = useState<CheckResponse | null>(null)

  async function check() {
    setBusy(true)
    try {
      setData(await api.post(`${API}/check`, { path: path.trim(), answer }))
    } catch (err) {
      setData({ error: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusy(false)
    }
  }

  const r = data?.result
  return (
    <>
      <PageHeader title="Doppelganger Crew" subtitle="Check what an agent says about your repository against the source" />
      <div className="px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-4">
        <Card>
          <CardTitle>Agent answer to check</CardTitle>
          <label className="text-sm text-muted block mb-1" htmlFor="dc-path">Repository path (absolute, local checkout)</label>
          <Input id="dc-path" className="w-full font-mono" value={path} onChange={(e: any) => setPath(e.target.value)} placeholder="/path/to/repo" />
          <label className="text-sm text-muted block mt-3 mb-1" htmlFor="dc-answer">Answer text (symbols in `backticks`, citations as file.js:LINE)</label>
          <textarea id="dc-answer" className="w-full min-h-[140px] rounded-md border p-2 text-sm font-mono bg-transparent" value={answer} onChange={e => setAnswer(e.target.value)} />
          <div className="flex gap-2 mt-3">
            <Btn onClick={check} disabled={busy || !path.trim() || !answer.trim()}>{busy ? 'Checking…' : 'Check claims'}</Btn>
            <Btn variant="ghost" onClick={() => launchChat.openChat({ agent: 'doppelganger', message: answer.trim() ? `Repository: ${path.trim()}\nCheck this answer against the source. For each function it names, give the real file:line, and list any that do not exist.\n\n${answer.trim()}` : `Repository: ${path.trim()}\nQuestion: `, autoSend: Boolean(path.trim() && answer.trim()) })}>Ask the Doppelganger agent</Btn>
          </div>
        </Card>

        {!r && !data?.error && <p className="text-sm text-muted">Paste an answer about your repository and select Check claims. Each `symbol` and file.js:LINE is marked Matches source, Wrong line or Not in repo.</p>}

        {data?.error && <Card><p role="alert" className="text-sm">Check failed: {data.error}</p></Card>}

        {r && (
          <>
            <div className="grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
              <StatCard label="Claims" value={r.claims} />
              <StatCard label="Verified" value={r.verified} accent />
              <StatCard label="Ghosts" value={r.ghosts} />
              <StatCard label="Drifted lines" value={r.drifted} />
            </div>
            {data?.repo && <p className="text-xs text-muted">Read {data.repo.fileCount} files, {data.repo.definitionCount} definitions{data.repo.truncated ? ' (truncated at 2,000 files)' : ''}.</p>}
            <Card>
              <CardTitle>Claims</CardTitle>
              {r.claims === 0
                ? <EmptyState title="No checkable claims" description="Put symbols in backticks or cite file.js:LINE." />
                : <table className="w-full text-sm">
                    <thead><tr className="text-left text-muted"><th className="py-1">Claim</th><th>Result</th><th>Where it is defined</th></tr></thead>
                    <tbody>
                      {r.symbols.map(s => (
                        <tr key={'s' + s.symbol} className="border-t"><td className="py-1 font-mono">{s.symbol}</td><td><Badge variant={tone[s.status]}>{label[s.status]}</Badge></td><td className="font-mono">{s.definedAt.map(d => `${d.file}:${d.line}`).join(', ') || 'not defined anywhere'}</td></tr>
                      ))}
                      {r.citations.map(c => (
                        <tr key={'c' + c.citation} className="border-t"><td className="py-1 font-mono">{c.citation}</td><td><Badge variant={tone[c.status]}>{label[c.status]}</Badge></td><td className="font-mono">{c.nearby.join(', ') || 'no definition within 3 lines'}</td></tr>
                      ))}
                    </tbody>
                  </table>}
            </Card>
          </>
        )}
      </div>
    </>
  )
}
