import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ObjectArt } from '../sky/ObjectArt';
import { FavoriteButton } from './FavoriteButton';
import { OBJECT_TYPES, DIFFICULTIES } from '../../services/models';
import { formatDistance, formatMagnitude } from '../../utils/format';

export const ObjectCard = memo(function ObjectCard({ object, backTo }) {
  return (
    <article className="card object-card">
      <Link to={`/catalog/${object.id}`} state={{ from: backTo }} className="object-card__link">
        <div className="object-card__art">
          <ObjectArt object={object} />
          <span className="object-card__number">{object.title}</span>
          <span className={`difficulty difficulty--${object.difficulty}`}>{DIFFICULTIES[object.difficulty]}</span>
        </div>
        <div className="object-card__body">
          <span className="type-tag" style={{ '--tag': OBJECT_TYPES[object.type].color }}>{object.typeLabel}</span>
          <h3>{object.name || `${object.typeLabel} ${object.title}`}</h3>
          <dl className="object-card__meta">
            <div><dt>Блеск</dt><dd>{formatMagnitude(object.magnitude)}</dd></div>
            <div><dt>Созвездие</dt><dd>{object.constellationName}</dd></div>
            <div><dt>Расстояние</dt><dd>{formatDistance(object.distanceLy)}</dd></div>
          </dl>
        </div>
      </Link>
      <FavoriteButton object={object} className="object-card__fav" />
    </article>
  );
});
