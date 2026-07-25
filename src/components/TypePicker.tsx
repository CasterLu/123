import type { ScriptKind } from '../types'
import { SCRIPT_KIND_META } from '../types'

type TypePickerProps = {
  value: ScriptKind
  onChange: (kind: ScriptKind) => void
  onNext: () => void
  onBack: () => void
}

const KINDS: ScriptKind[] = ['npc', 'portal', 'quest', 'shop']

export function TypePicker({ value, onChange, onNext, onBack }: TypePickerProps) {
  return (
    <section className="panel type-panel" aria-labelledby="type-title">
      <div className="panel-head">
        <h2 id="type-title">選擇腳本類型</h2>
        <p>先決定這次要產生哪一種私服腳本。</p>
      </div>

      <div className="type-grid" role="radiogroup" aria-label="腳本類型">
        {KINDS.map((kind) => {
          const meta = SCRIPT_KIND_META[kind]
          const selected = value === kind
          return (
            <button
              key={kind}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`type-option accent-${meta.accent}${selected ? ' selected' : ''}`}
              onClick={() => onChange(kind)}
            >
              <span className="type-glyph" aria-hidden="true" />
              <span className="type-title">{meta.title}</span>
              <span className="type-blurb">{meta.blurb}</span>
            </button>
          )
        })}
      </div>

      <div className="panel-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          返回
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext}>
          下一步：填寫設定
        </button>
      </div>
    </section>
  )
}
