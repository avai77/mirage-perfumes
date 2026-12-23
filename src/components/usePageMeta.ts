import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useProducts } from '../context/hooks';
import { pageMeta } from '../lib/seo';

/** Keeps the browser tab title right when the visitor moves between pages. */
export function usePageMeta() {
  const { pathname } = useLocation();
  const products = useProducts();
  useEffect(() => {
    document.title = pageMeta(pathname, products).title;
  }, [pathname, products]);
}
