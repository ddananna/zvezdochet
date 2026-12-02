import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';

export function SearchInput({ value, onSearch, placeholder = 'Поиск…', delay = 450, busy = false }) {
  const [text, setText] = useState(value);
  const debounced = useDebounce(text, delay);

  // URL изменился извне (назад/вперёд) — подтягиваем значение в поле
  useEffect(() => { setText(value); }, [value]);

  useEffect(() => {
    if (debounced.trim() !== value.trim()) onSearch(debounced.trim());
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="search">
      <span className="search__icon" aria-hidden="true">⌕</span>
      <input
        className="search__input"
        type="search"
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        aria-label="Поиск по каталогу"
        maxLength={60}
      />
      {busy && <span className="search__busy" aria-hidden="true" />}
      {text && !busy && (
        <button type="button" className="search__clear" onClick={() => setText('')} aria-label="Очистить">✕</button>
      )}
    </div>
  );
}
