/**
 * Sticky site header: logo, navigation, cart button with item count,
 * and a slide-down menu on phones.
 */
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logoMark from '../assets/logo-mark.webp';
import { useCart } from '../context/useCart';
import { BagIcon, CloseIcon, MenuIcon } from './Icons';

const NAV = [
  { to: '/catalog', label: 'Каталог' },
  { to: '/delivery', label: 'Доставка и оплата' },
  { to: '/contacts', label: 'О нас и контакты' },
];

export function Header() {
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  // The menu remembers on which page it was opened. When the page
  // changes, `menuOpen` becomes false automatically — no effect needed.
  const [openOnPage, setOpenOnPage] = useState<string | null>(null);
  const menuOpen = openOnPage === pathname;

  // Make the header more compact after scrolling a little.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label="Mirage Perfumes — на главную">
          <img src={logoMark} alt="" width="22" height="41" className="brand__mark" />
          <span className="brand__text">
            <span className="brand__name">Mirage</span>
            <span className="brand__sub">perfumes.kg</span>
          </span>
        </Link>

        <nav
          id="main-nav"
          className={`site-nav ${menuOpen ? 'site-nav--open' : ''}`}
          aria-label="Основное меню"
        >
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className="site-nav__link">
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          <Link to="/cart" className="icon-btn cart-btn" aria-label={`Корзина, товаров: ${count}`}>
            <BagIcon />
            {count > 0 && <span className="cart-btn__count">{count}</span>}
          </Link>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setOpenOnPage(menuOpen ? null : pathname)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
