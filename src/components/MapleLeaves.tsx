const LEAVES = Array.from({ length: 12 }, (_, i) => i)

export function MapleLeaves() {
  return (
    <div className="maple-field" aria-hidden="true">
      {LEAVES.map((i) => (
        <span
          key={i}
          className={`maple-leaf leaf-${i % 4}`}
          style={{
            left: `${6 + ((i * 8) % 88)}%`,
            animationDelay: `${(i % 7) * 0.7}s`,
            animationDuration: `${10 + (i % 5) * 2.2}s`,
          }}
        />
      ))}
    </div>
  )
}
