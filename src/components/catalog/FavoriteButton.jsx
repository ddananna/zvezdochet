import { useFavorites } from '../../hooks/useFavorites';

export function FavoriteButton({ object, className = '', withLabel = false }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(object.id);
  const label = active ? 'Убрать из избранного' : 'В избранное';

  return (
    <button
      type="button"
      className={`fav-btn ${active ? 'is-active' : ''} ${withLabel ? 'fav-btn--wide' : ''} ${className}`}
      onClick={(e) => { e.preventDefault(); toggleFavorite(object); }}
      aria-pressed={active}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{active ? '★' : '☆'}</span>
      {withLabel && <span>{active ? 'В избранном' : 'В избранное'}</span>}
    </button>
  );
}
