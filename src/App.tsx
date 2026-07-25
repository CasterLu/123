import { useEffect, useState } from 'react'
import type { ScriptKind, WizardForms, WizardStep } from './types'
import { DEFAULT_FORMS, SCRIPT_KIND_META } from './types'
import {
  generateNpcScript,
  generatePortalScript,
  generateQuestScript,
  generateShopScript,
} from './generators/scripts'
import { Hero } from './components/Hero'
import { TypePicker } from './components/TypePicker'
import { ScriptForm } from './components/ScriptForm'
import { ResultPanel } from './components/ResultPanel'
import { MapleLeaves } from './components/MapleLeaves'
import './App.css'

function buildScript(kind: ScriptKind, forms: WizardForms): string {
  switch (kind) {
    case 'npc':
      return generateNpcScript(forms.npc)
    case 'portal':
      return generatePortalScript(forms.portal)
    case 'quest':
      return generateQuestScript(forms.quest)
    case 'shop':
      return generateShopScript(forms.shop)
  }
}

export default function App() {
  const [step, setStep] = useState<WizardStep>('landing')
  const [kind, setKind] = useState<ScriptKind>('npc')
  const [forms, setForms] = useState<WizardForms>(DEFAULT_FORMS)
  const [script, setScript] = useState('')

  useEffect(() => {
    document.documentElement.dataset.step = step
  }, [step])

  const goGenerate = () => {
    setScript(buildScript(kind, forms))
    setStep('result')
  }

  return (
    <div className="app">
      <MapleLeaves />
      <header className="topbar">
        <button
          type="button"
          className="brand-mark"
          onClick={() => setStep('landing')}
          aria-label="回到首頁"
        >
          <span className="leaf-icon" aria-hidden="true" />
          <span>楓之谷腳本精靈</span>
        </button>
        {step !== 'landing' && (
          <nav className="steps" aria-label="製作進度">
            <span className={step === 'type' ? 'on' : ''}>類型</span>
            <span className={step === 'form' ? 'on' : ''}>設定</span>
            <span className={step === 'result' ? 'on' : ''}>產出</span>
          </nav>
        )}
      </header>

      <main>
        {step === 'landing' && (
          <Hero onStart={() => setStep('type')} />
        )}
        {step === 'type' && (
          <TypePicker
            value={kind}
            onChange={setKind}
            onNext={() => setStep('form')}
            onBack={() => setStep('landing')}
          />
        )}
        {step === 'form' && (
          <ScriptForm
            kind={kind}
            forms={forms}
            onChange={setForms}
            onBack={() => setStep('type')}
            onGenerate={goGenerate}
            meta={SCRIPT_KIND_META[kind]}
          />
        )}
        {step === 'result' && (
          <ResultPanel
            kind={kind}
            script={script}
            onBack={() => setStep('form')}
            onRestart={() => {
              setForms(DEFAULT_FORMS)
              setStep('type')
            }}
          />
        )}
      </main>

      <footer className="site-footer">
        <p>
          僅供私服腳本學習與開發 · 請勿用於官方伺服器外掛或違規自動化
        </p>
      </footer>
    </div>
  )
}
