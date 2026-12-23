/**
 * CATALOG PAGE
 * Filters live in the page address (?brand=Dior&gender=male&max=8000&q=...),
 * so a filtered view can be shared as a link, e.g. in Instagram stories.
 */
import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Dialog } from '../components/Dialog';
import { FilterIcon } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { useProducts } from '../context/hooks';
import { CATALOG_IS_SAMPLE } from '../data/products';
import { brandsOf, filterProducts, sortProducts, type SortOption } from '../services/productService';
import { buildWishMessage, whatsappLink } from '../services/orderService';
import type { Gender, Vibe } from '../types/product';
import { formatPrice, GENDER_LABELS, plural, VIBE_LABELS } from '../utils/format';

const SORT_LABELS: Record<SortOption, string> = {
  popular: 'Сначала популярные',
  'price-asc': 'Сначала дешевле',
  'price-desc': 'Сначала дороже',
  name: 'По названию',
};
const PRICE_STEPS = [3000, 6000, 10000];
const GENDERS = Object.keys(GENDER_LABELS) as Gender[];
const VIBES = Object.keys(VIBE_LABELS) as Vibe[];

/** Returns the value only if it is one of the allowed ones (addresses can be typed by hand). */
const oneOf = <T extends string>(value: string | null, allowed: T[]) => allowed.find((x) => x === value);

export function CatalogPage() {
  const products = useProducts();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Read the current filters from the address.
  const brands = params.getAll('brand');
  const gender = oneOf(params.get('gender'), GENDERS);
  const vibe = oneOf(params.get('vibe'), VIBES);
  const maxPrice = Number(params.get('max')) || undefined;
  const query = params.get('q') ?? '';
  const sort = oneOf(params.get('sort'), Object.keys(SORT_LABELS) as SortOption[]) ?? 'popular';

  const visible = sortProducts(filterProducts(products, { brands, gender, vibe, maxPrice, query }), sort);

  /** Changes the address. Filters replace each other in history, so "Back" leaves the catalog. */
  const change = (edit: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    edit(next);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const set = (key: string, value?: string | number) => change((p) => (value ? p.set(key, String(value)) : p.delete(key)));
  const toggleBrand = (name: string) =>
    change((p) => (brands.includes(name) ? p.delete('brand', name) : p.append('brand', name)));
  const reset = () => setParams({}, { replace: true, preventScrollReset: true });

  // Active filters shown as removable chips.
  const chips = [
    ...(query ? [{ label: `«${query}»`, remove: () => set('q') }] : []),
    ...brands.map((b) => ({ label: b, remove: () => toggleBrand(b) })),
    ...(vibe ? [{ label: VIBE_LABELS[vibe].title, remove: () => set('vibe') }] : []),
    ...(maxPrice ? [{ label: `до ${formatPrice(maxPrice)}`, remove: () => set('max') }] : []),
  ];
  const countText = `${visible.length} ${plural(visible.length, ['аромат', 'аромата', 'ароматов'])}`;

  return (
    <div className="container page">
      <h1>{brands.length === 1 ? brands[0] : 'Каталог ароматов'}</h1>
      {CATALOG_IS_SAMPLE && <p className="lead">Точную цену и наличие подтвердим в WhatsApp до оплаты. Картинки пока иллюстрации, а не фото флаконов.</p>}

      <div className="toolbar">
        <div className="tabs" role="group" aria-label="Для кого">
          <button type="button" aria-pressed={!gender} onClick={() => set('gender')}>Все</button>
          {GENDERS.map((g) => (
            <button key={g} type="button" aria-pressed={gender === g} onClick={() => set('gender', g)}>{GENDER_LABELS[g]}</button>
          ))}
        </div>
        <button type="button" className="toolbar__btn" onClick={() => setFiltersOpen(true)}>
          <FilterIcon /> Фильтры{chips.length > 0 && ` (${chips.length})`}
        </button>
        <label className="toolbar__sort">
          <span className="visually-hidden">Сортировка</span>
          <select id="catalog-sort" value={sort} onChange={(e) => set('sort', e.target.value === 'popular' ? '' : e.target.value)}>
            {Object.entries(SORT_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>

      <div className="found">
        <p aria-live="polite">{countText}</p>
        {chips.map((c) => (
          <button key={c.label} type="button" className="chip" onClick={c.remove} aria-label={`Убрать фильтр: ${c.label}`}>
            {c.label} <span aria-hidden="true">×</span>
          </button>
        ))}
        {(chips.length > 0 || gender) && <button type="button" className="text-btn" onClick={reset}>Сбросить всё</button>}
      </div>

      {visible.length > 0 ? (
        <div className="grid">
          <h2 className="visually-hidden">Список ароматов</h2>
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <div className="empty">
          <h2>Ничего не нашлось</h2>
          <p>Попробуйте убрать часть фильтров. Или спросите нас: возможно, этот аромат можно привезти.</p>
          <div className="actions">
            <button type="button" className="btn btn--dark" onClick={reset}>Сбросить фильтры</button>
            <a className="btn btn--line" href={whatsappLink(query ? buildWishMessage(query) : undefined)} target="_blank" rel="noopener noreferrer">Спросить в WhatsApp</a>
          </div>
        </div>
      )}

      <Dialog open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Фильтры">
        <div className="drawer-body">
          <FilterGroup title="Бренд">
            {brandsOf(products).map((b) => (
              <button key={b.name} type="button" className="chip" aria-pressed={brands.includes(b.name)} onClick={() => toggleBrand(b.name)}>{b.name}</button>
            ))}
          </FilterGroup>
          <FilterGroup title="Когда носить">
            {VIBES.map((v) => (
              <button key={v} type="button" className="chip" aria-pressed={vibe === v} onClick={() => set('vibe', vibe === v ? '' : v)}>{VIBE_LABELS[v].title}</button>
            ))}
          </FilterGroup>
          <FilterGroup title="Цена">
            {PRICE_STEPS.map((n) => (
              <button key={n} type="button" className="chip" aria-pressed={maxPrice === n} onClick={() => set('max', maxPrice === n ? '' : n)}>до {formatPrice(n)}</button>
            ))}
          </FilterGroup>
        </div>
        <div className="drawer-foot">
          <button type="button" className="btn btn--gold btn--block" onClick={() => setFiltersOpen(false)}>Показать {countText}</button>
          <button type="button" className="btn btn--line btn--block" onClick={reset}>Сбросить всё</button>
        </div>
      </Dialog>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="filter-group">
      <legend>{title}</legend>
      <div>{children}</div>
    </fieldset>
  );
}
