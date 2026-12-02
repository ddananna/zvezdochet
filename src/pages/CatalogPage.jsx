import { useCallback, useMemo, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCatalogParams } from '../hooks/useCatalogParams';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePreferences } from '../context/PreferencesContext';
import { getObjects, getCatalogMeta } from '../services/catalogApi';
import { SORT_FIELDS } from '../services/models';
import { pluralize } from '../utils/format';
import { SearchInput } from '../components/catalog/SearchInput';
import { FilterPanel } from '../components/catalog/FilterPanel';
import { ObjectCard } from '../components/catalog/ObjectCard';
import { Pagination } from '../components/ui/Pagination';
import { CardSkeleton, EmptyState, ErrorState } from '../components/ui/Feedback';

export default function CatalogPage() {
  useDocumentTitle('Каталог');
  const location = useLocation();
  const { params, update, resetFilters, activeFilters } = useCatalogParams();
  const { setPreference } = usePreferences();
  const [filtersOpen, setFiltersOpen] = useState(false);

  // одинаковые параметры → одинаковый ключ → без повторного запроса
  const queryKey = useMemo(() => JSON.stringify(params), [params]);
  const { data, loading, error, reload } = useFetch((signal) => getObjects(params, { signal }), queryKey);
  const meta = useFetch((signal) => getCatalogMeta({ signal }), 'meta');

  const handleSearch = useCallback((q) => update({ q }, { replace: true }), [update]);
  const handleFilter = useCallback((patch) => update(patch), [update]);
  const handlePage = useCallback((page) => {
    update({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [update]);
  const handleSize = useCallback((size) => {
    setPreference('pageSize', size);
    update({ size });
  }, [update, setPreference]);

  if (error?.code === 'offline' && !data) {
    return <Navigate to="/offline" replace state={{ from: location.pathname + location.search }} />;
  }

  return (
    <div className="container page catalog">
      <header className="page-header page-header--row">
        <div>
          <p className="eyebrow">Каталог Мессье</p>
          <h1>Объекты глубокого неба</h1>
        </div>
        <SearchInput value={params.q} onSearch={handleSearch} busy={loading && Boolean(data)}
          placeholder="M42, Андромеда, шаровое скопление…" />
      </header>

      <div className="catalog__layout">
        <div className={`catalog__filters ${filtersOpen ? 'is-open' : ''}`}>
          <FilterPanel params={params} onChange={handleFilter} onReset={resetFilters} activeCount={activeFilters} meta={meta.data} />
        </div>

        <section className="catalog__results" aria-busy={loading}>
          <div className="toolbar">
            <button type="button" className="btn btn--ghost btn--sm toolbar__filters" onClick={() => setFiltersOpen((v) => !v)}>
              Фильтры{activeFilters ? ` · ${activeFilters}` : ''}
            </button>
            <span className="toolbar__count">
              {data ? `Найдено ${pluralize(data.total, ['объект', 'объекта', 'объектов'])}` : 'Загрузка…'}
            </span>
            <div className="toolbar__sort">
              <select className="input select input--sm" value={params.sort} aria-label="Сортировка"
                onChange={(e) => update({ sort: e.target.value })}>
                {Object.entries(SORT_FIELDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button type="button" className="icon-btn" aria-label="Направление сортировки"
                title={params.order === 'asc' ? 'По возрастанию' : 'По убыванию'}
                onClick={() => update({ order: params.order === 'asc' ? 'desc' : 'asc' })}>
                {params.order === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>

          {error && <ErrorState error={error} onRetry={reload} />}

          {!error && (
            <div className={`grid grid--cards ${loading && data ? 'is-refreshing' : ''}`}>
              {!data && <CardSkeleton count={Number(params.size) > 12 ? 12 : 9} />}
              {data?.items.map((o) => <ObjectCard key={o.id} object={o} backTo={location.search} />)}
            </div>
          )}

          {data && data.total === 0 && !error && (
            <EmptyState icon="☁" title="Ничего не найдено"
              text="Облака закрыли эту часть неба. Попробуйте ослабить фильтры или изменить запрос."
              action={<button type="button" className="btn btn--primary" onClick={resetFilters}>Сбросить фильтры</button>} />
          )}

          {data && data.total > 0 && (
            <Pagination page={data.page} totalPages={data.totalPages} pageSize={data.pageSize}
              onPage={handlePage} onSize={handleSize} />
          )}
        </section>
      </div>
    </div>
  );
}
