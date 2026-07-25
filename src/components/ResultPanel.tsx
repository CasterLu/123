import { useState } from 'react'
import type { ScriptKind } from '../types'
import { SCRIPT_KIND_META } from '../types'

type ResultPanelProps = {
  kind: ScriptKind
  script: string
  onBack: () => void
  onRestart: () => void
}

export function ResultPanel({
  kind,
  script,
  onBack,
  onRestart,
}: ResultPanelProps) {
  const [copied, setCopied] = useState(false)
  const meta = SCRIPT_KIND_META[kind]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(script)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      const area = document.createElement('textarea')
      area.value = script
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  const download = () => {
    const blob = new Blob([script], { type: 'text/javascript;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${kind}-script.js`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="panel result-panel" aria-labelledby="result-title">
      <div className="panel-head">
        <h2 id="result-title">{meta.title}腳本已就緒</h2>
        <p>可複製或下載後放到私服 scripts 目錄使用。</p>
      </div>

      <div className="result-toolbar">
        <button type="button" className="btn btn-primary" onClick={copy}>
          {copied ? '已複製！' : '複製腳本'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={download}>
          下載 .js
        </button>
      </div>

      <pre className="code-view" tabIndex={0}>
        <code>{script}</code>
      </pre>

      <div className="panel-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          返回修改
        </button>
        <button type="button" className="btn btn-secondary" onClick={onRestart}>
          再做一份
        </button>
      </div>
    </section>
  )
}
