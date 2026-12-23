/** Round WhatsApp button in the corner of every page except checkout. */
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { whatsappLink } from '../services/orderService';
import { WhatsAppIcon } from './Icons';

export function WhatsAppFloat() {
  const { pathname } = useLocation();
  // On the home page it waits until the first scroll, so it never covers the hero buttons.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 200);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname === '/cart') return null;
  // The perfume page has its own buy bar with WhatsApp on phones.
  const onPerfume = pathname.startsWith('/perfume/');
  return (
    <aside aria-label="Быстрая связь">
      <a
        className={`wa-float ${onPerfume ? 'wa-float--desktop' : ''} ${pathname === '/' && !scrolled ? 'wa-float--hidden' : ''}`}
        href={whatsappLink('Здравствуйте! Хочу проконсультироваться по ароматам.')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Написать нам в WhatsApp"
      >
        <WhatsAppIcon size={28} />
      </a>
    </aside>
  );
}
