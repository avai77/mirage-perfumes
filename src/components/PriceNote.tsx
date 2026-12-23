import { CATALOG_IS_SAMPLE } from '../data/products';

/** Shown next to every price that matters while the catalog is still an example (data/products.ts). */
export function PriceNote() {
  if (!CATALOG_IS_SAMPLE) return null;
  return <p className="muted">Точную цену и наличие подтвердим в WhatsApp до оплаты.</p>;
}
