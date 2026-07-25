type HeroProps = {
  onStart: () => void
}

export function Hero({ onStart }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-brand">
      <div className="hero-sky" aria-hidden="true" />
      <div className="hero-hills" aria-hidden="true" />
      <div className="hero-content">
        <p className="hero-kicker">Private Server Script Studio</p>
        <h1 id="hero-brand" className="hero-brand">
          楓之谷腳本精靈
        </h1>
        <p className="hero-lead">
          一步步產出 NPC、傳送門、任務與商店腳本，讓冒險從對話框開始。
        </p>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={onStart}>
            開始製作腳本
          </button>
        </div>
      </div>
    </section>
  )
}
