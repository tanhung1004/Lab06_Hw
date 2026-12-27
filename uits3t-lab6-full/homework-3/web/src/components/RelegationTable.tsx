import type { RankedStanding } from '../lib/league';

interface RelegationTableProps { rows: readonly RankedStanding[]; targetId: string }

export function RelegationTable({ rows, targetId }: RelegationTableProps) {
  return <section className="panel table-panel" aria-labelledby="table-title">
    <div className="panel-title"><div><span className="label">LEAGUE OVERVIEW</span><h2 id="table-title">Relegation race</h2></div><span className="period">DEMO · ROUND 18</span></div>
    <table className="standings-table" aria-labelledby="table-title">
      <thead><tr><th scope="col">POS</th><th scope="col">CLUB</th><th scope="col">PTS</th><th scope="col">Δ</th></tr></thead>
      <tbody>{rows.map(team => <tr className={`table-row ${team.id === targetId ? 'highlight' : ''}`} key={team.id}>
        <td><span className="rank-number">{String(team.rank).padStart(2, '0')}</span></td>
        <th scope="row" className="club"><b>{team.name}</b></th>
        <td><strong>{team.points}</strong></td>
        <td className={team.rankDelta === null ? '' : team.rankDelta > 0 ? 'positive' : team.rankDelta < 0 ? 'negative' : ''}>
          {team.rankDelta === null ? '—' : team.rankDelta > 0 ? `↑${team.rankDelta}` : team.rankDelta < 0 ? `↓${Math.abs(team.rankDelta)}` : '–'}
        </td>
      </tr>)}</tbody>
    </table>
    <div className="table-foot"><span className="legend" /> Bottom two positions in this sample league</div>
  </section>;
}
