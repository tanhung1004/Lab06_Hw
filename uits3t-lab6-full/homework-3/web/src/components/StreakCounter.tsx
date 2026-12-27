interface StreakCounterProps { streak: number | null }

export function StreakCounter({ streak }: StreakCounterProps) {
  return <section className="streak-card" aria-labelledby="streak-title">
    <div>
      <span className="label" id="streak-title">CURRENT LOSING STREAK</span>
      <div className="streak-number" aria-live="polite">{streak === null ? '—' : String(streak).padStart(2, '0')}<span>matches</span></div>
      <p>{streak === null ? 'No match results available.' : streak === 0 ? 'The current losing streak has ended.' : 'Consecutive losses in the current run.'}</p>
    </div>
    <div className="streak-bars" aria-hidden="true">{Array.from({ length: Math.min(streak ?? 0, 6) }, (_, index) => <i key={index} />)}{streak === 0 && <b />}</div>
    <span className="live-tag"><i /> DEMO</span>
  </section>;
}
