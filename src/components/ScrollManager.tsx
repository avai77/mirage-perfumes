/**
 * Scroll behaviour when the page changes:
 *  - new page  -> jump to the top
 *  - link with ?section=xyz -> smooth-scroll to the element with id="xyz"
 */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollManager() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const section = new URLSearchParams(search).get('section');
    if (section) {
      // Wait one frame so the page has rendered.
      requestAnimationFrame(() =>
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
      return;
    }
    window.scrollTo({ top: 0 });
    // Only react to page changes, not to every filter change in the catalog.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
