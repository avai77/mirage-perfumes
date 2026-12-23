/** Safe browser storage: never throws (private mode, blocked cookies) and works during the build. */
type Kind = 'local' | 'session';

const area = (kind: Kind) => (kind === 'local' ? window.localStorage : window.sessionStorage);

export function load<T>(key: string, fallback: T, kind: Kind = 'local'): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = area(kind).getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown, kind: Kind = 'local') {
  try {
    area(kind).setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the site still works, it just won't remember */
  }
}
