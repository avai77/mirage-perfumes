/**
 * CATALOG PAGE
 * Filters live in the page address (?brand=Dior&gender=male&vibe=fresh&q=...),
 * so a filtered view can be shared as a link, e.g. in Instagram stories.
 */
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { usePageTitle } from '../components/usePageTitle';
import {
  filterProducts,
  getBrands,
  getProducts,
  sortProducts,
  type SortOption,
} from '../services/productService';
import { useAsync } from '../services/useAsync';
import type { Gender, Vibe } from '../types/product';
import { GENDER_LABELS, plural, VIBE_LABELS } from '../utils/format';

const SORT_LABELS: Record<SortOption, string> = {
  popular: 'Сначала популярные',
  'price-asc': 'Сначала дешевле',
  'price-desc': 'Сначала дороже',
  name: 'По названию',
};

export function CatalogPage() {
  usePageTitle('Каталог ароматов');
  const { data: products = [], loading } = useAsync(getProducts);
  const { data: brands = [] } = useAsync(getBrands);
  const [params, setParams] = useSearchParams();

  // Read current filters from the address bar.
  const brand = params.get('brand') ?? '';
  const gender = (params.get('gender') ?? '') as Gender | '';
  const vibe = (params.get('vibe') ?? '') as Vibe | '';
  const query = params.get('q') ?? '';
  const sort = (params.get('sort') ?? 'popular') as SortOption;

  /** Updates one filter in the address bar (empty value = remove it). */
  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const visible = useMemo(
    () =>
      sortProducts(
        filterProducts(products, {
          brand: brand || undefined,
          gender: gender || undefined,
          vibe: vibe || undefined,
          query,
        }),
        sort,
      ),
    [products, brand, gender, vibe, query, sort],
  );

  const hasFilters = Boolean(brand || gender || vibe || query);

  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <p className="eyebrow">Mirage Perfumes</p>
          <h1 className="page-hero__title">Каталог ароматов</h1>
          <p className="page-hero__lead">
            {vibe ? VIBE_LABELS[vibe].text : 'Нишевая и дизайнерская парфюмерия с бесплатной доставкой по Кыргызстану.'}
          </p>
        </div>
      </div>

      <div className="container section section--tight">
        {/* ---------- Filters ---------- */}
        <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="field field--search">
            <span className="field__label">Поиск</span>
            <input
              type="search"
              placeholder="Бренд, название или нота"
              value={query}
              onChange={(e) => setParam('q', e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field__label">Бренд</span>
            <select value={brand} onChange={(e) => setParam('brand', e.target.value)}>
              <option value="">Все бренды</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field__label">Для кого</span>
            <select value={gender} onChange={(e) => setParam('gender', e.target.value)}>
              <option value="">Все</option>
              {(Object.keys(GENDER_LABELS) as Gender[]).map((g) => (
                <option key={g} value={g}>{GENDER_LABELS[g]}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field__label">Настроение</span>
            <select value={vibe} onChange={(e) => setParam('vibe', e.target.value)}>
              <option value="">Любое</option>
              {(Object.keys(VIBE_LABELS) as Vibe[]).map((v) => (
                <option key={v} value={v}>{VIBE_LABELS[v].title}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field__label">Сортировка</span>
            <select value={sort} onChange={(e) => setParam('sort', e.target.value === 'popular' ? '' : e.target.value)}>
              {(Object.keys(SORT_LABELS) as SortOption[]).map((s) => (
                <option key={s} value={s}>{SORT_LABELS[s]}</option>
              ))}
            </select>
          </label>
        </form>

        <div className="results-bar" aria-live="polite">
          <p>
            {loading
              ? 'Загружаем…'
              : `Найдено ${visible.length} ${plural(visible.length, ['аромат', 'аромата', 'ароматов'])}`}
          </p>
          {hasFilters && (
            <button type="button" className="link-btn" onClick={() => setParams({}, { replace: true })}>
              Сбросить фильтры
            </button>
          )}
        </div>

        {/* ---------- Results ---------- */}
        {visible.length > 0 ? (
          <div className="product-grid">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          !loading && (
            <div className="empty">
              <p>По вашему запросу ничего не найдено.</p>
              <p>Напишите нам в WhatsApp: возможно, нужный аромат есть под заказ.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
