import { memo } from 'react';
import { Link } from 'react-router-dom';
import { OBJECT_TYPES } from '../../services/models';

const tone = (chance) => (chance >= 70 ? 'good' : chance >= 35 ? 'mid' : 'bad');

export const ForecastList = memo(function ForecastList({ forecast, results }) {
  const resultMap = new Map((results ?? []).map((r) => [r.objectId, r]));
  return (
    <ul className="forecast">
      {forecast.map(({ target, chance, altitude, reason }) => {
        const result = resultMap.get(target.id);
        return (
          <li key={target.id} className={`forecast__row ${result ? (result.seen ? 'is-seen' : 'is-missed') : ''}`}>
            <span className="forecast__dot" style={{ background: OBJECT_TYPES[target.type]?.color }} />
            <Link to={`/catalog/${target.id}`} className="forecast__name">
              <b>{target.title}</b> {target.name}
            </Link>
            <span className="forecast__meta">↑ {altitude}° · {reason}</span>
            {result ? (
              <span className={`verdict verdict--${result.seen ? 'seen' : 'missed'}`}>
                {result.verdict}{result.seen && ` · ${result.quality}`}
              </span>
            ) : (
              <span className={`chance chance--${tone(chance)}`}>
                <span className="chance__bar"><span style={{ width: `${chance}%` }} /></span>
                {chance}%
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
});
