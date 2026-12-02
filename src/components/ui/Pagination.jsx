import { memo } from 'react';
import { PAGE_SIZES } from '../../services/models';

function pageWindow(page, total) {
  const pages = new Set([1, total, page, page - 1, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
}

export const Pagination = memo(function Pagination({ page, totalPages, pageSize, onPage, onSize }) {
  return (
    <nav className="pagination" aria-label="Страницы">
      <div className="pagination__pages">
        <button type="button" className="page-btn" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Назад">←</button>
        {pageWindow(page, totalPages).map((p, i) => (p === '…'
          ? <span key={`gap${i}`} className="page-gap">…</span>
          : (
            <button key={p} type="button" className={`page-btn ${p === page ? 'is-active' : ''}`}
              aria-current={p === page ? 'page' : undefined} onClick={() => onPage(p)}>{p}</button>
          )))}
        <button type="button" className="page-btn" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Вперёд">→</button>
      </div>
      <label className="pagination__size">
        На странице
        <select className="input select input--sm" value={pageSize} onChange={(e) => onSize(Number(e.target.value))}>
          {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
    </nav>
  );
});
