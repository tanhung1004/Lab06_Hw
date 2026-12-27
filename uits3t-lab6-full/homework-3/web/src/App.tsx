import { calculateRelegationStatus, currentLosingStreak } from './lib/league';
import { demoMatchResults, demoStandings } from './lib/demoData';
import { RelegationTable } from './components/RelegationTable';
import { FanStories } from './components/FanStories';
import { StreakCounter } from './components/StreakCounter';

export function App() {
  const status = calculateRelegationStatus(demoStandings, 'man-dan');
  const streak = currentLosingStreak(demoMatchResults);
  if (!status) return <main className="dashboard"><h1>League data unavailable</h1></main>;

  return <main className="dashboard">
    <header className="header">
      <div className="club-brand"><span className="crest" aria-hidden="true">MD</span><div><b>MAN DAN <i>FC</i></b><small>SEASON MONITOR / SAMPLE</small></div></div>
      <nav aria-label="Dashboard sections"><a className="selected" href="#overview">Overview</a><a href="#table">League table</a><a href="#stories">Fan stories</a></nav>
      <span className="sample-pill"><i /> DEMO DATA</span>
    </header>
    <section className="page-heading" id="overview" aria-labelledby="page-title">
      <div><span className="eyebrow">S3T FOOTBALL INTELLIGENCE · ILLUSTRATIVE DATA</span><h1 id="page-title">Pressure makes <em>the story.</em></h1><p>Sample match results show how the tracker calculates form and table position.</p></div>
      <span className="season-mark" aria-label="Sample season 2026 to 2027">26<span>/27</span></span>
    </section>
    <p className="data-notice" role="status">Sample data only. No verified league feed is connected.</p>
    <section className="metrics" aria-label="Man Dan FC sample season metrics">
      <StreakCounter streak={streak} />
      <div className="metric-card"><span className="label">TABLE POSITION</span><div className="metric-value">{String(status.team.rank).padStart(2, '0')}<span>of {status.teamCount}</span></div><p>{status.isSecondFromBottom ? 'Second from bottom in sample table' : 'Sample league position'}</p><div className="mini-track" aria-hidden="true"><span style={{ width: `${(status.team.rank / status.teamCount) * 100}%` }} /></div></div>
      <div className="metric-card"><span className="label">GAP TO SAFETY</span><div className="metric-value">{status.pointsToSafety}<span>pts</span></div><p>{status.pointsAboveBottom} points above the bottom club</p><div className="metric-foot"><span>LAST 6 SAMPLE RESULTS</span><b className="form-loss">{demoMatchResults.join(' ')}</b></div></div>
    </section>
    <div className="main-grid">
      <div id="table"><RelegationTable rows={status.ranked} targetId="man-dan" /></div>
      <div id="stories"><FanStories /></div>
    </div>
    <footer>MAN DAN FC · SAMPLE SEASON MONITOR <span>Illustrative content · data source not connected</span></footer>
  </main>;
}
