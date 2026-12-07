import { useEffect, useState } from 'react';

/**
 * Small helper hook: runs an async function (like getProducts) and
 * gives back { data, loading }. Re-runs when `deps` change.
 * Works the same whether data comes from a local file or a CRM API.
 *
 *   const { data: products = [], loading } = useAsync(getProducts);
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  // We remember which `deps` the stored result belongs to, so stale
  // results (e.g. from the previous product page) are never shown.
  const [result, setResult] = useState<{ deps: unknown[]; data: T } | null>(null);

  useEffect(() => {
    let cancelled = false; // ignore the answer if the page changed meanwhile
    fn().then((data) => {
      if (!cancelled) setResult({ deps, data });
    });
    return () => {
      cancelled = true;
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- deps are passed in by the caller
  }, deps);

  const fresh = result !== null && sameDeps(result.deps, deps);
  return { data: fresh ? result.data : undefined, loading: !fresh };
}

function sameDeps(a: unknown[], b: unknown[]) {
  return a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
}
