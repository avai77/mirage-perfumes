import { useEffect } from 'react';

/** Sets the browser tab title: "Каталог — Mirage Perfumes". */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — Mirage Perfumes` : 'Mirage Perfumes — нишевая и дизайнерская парфюмерия в Кыргызстане';
  }, [title]);
}
