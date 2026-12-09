import { DIMENSIONS, average, monthLabel } from '../lib.js';
import { ScoreMeter } from './Scores.jsx';

export default function Timeline({ reviews, empty }) {
  if (!reviews.length) return <p className="empty">{empty}</p>;
  return (
    <ol className="timeline">
      {reviews.map((r) => (
        <li key={r.id}>
          <div className="t-head">
            <h3>{monthLabel(r.month)}</h3>
            <span className="avg">Average {average(r)}</span>
          </div>
          <dl className="t-scores">
            {DIMENSIONS.map((d) => (
              <div key={d.key}>
                <dt>{d.label}</dt>
                <dd><ScoreMeter value={r[d.key]} /></dd>
              </div>
            ))}
          </dl>
          <p className="t-comment">{r.comment}</p>
        </li>
      ))}
    </ol>
  );
}
