/**
 * Sticky header: logo, navigation, search, favourites, cart,
 * and a slide-down menu on phones. On the home page it lies over the hero
 * picture and turns solid after scrolling.
 */
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logoMark from '../assets/logo-mark.webp';
import { useCart, useFavorites } from '../context/hooks';
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon } from './Icons';
import { SearchDialog } from './SearchDialog';

const NAV = [
  { to: '/catalog', label: 'Каталог' },
  { to: '/finder', label: 'Подбор аромата' },
  { to: '/delivery', label: 'Доставка и оплата' },
  { to: '/contacts', label: 'Контакты' },
];

export function Header() {
  const { count, setDrawerOpen } = useCart();
  const { ids } = useFavorites();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();
  // The menu remembers on which page it was opened. When the page
  // changes, `menuOpen` becomes false automatically.
  const [openOnPage, setOpenOnPage] = useState<string | null>(null);
  const menuOpen = openOnPage === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const clear = pathname === '/' && !scrolled && !menuOpen;

  return (
    <header className={`header ${clear ? 'header--clear' : ''}`}>
      <div className="container header__inner">
        <Link to="/" className="brand" aria-label="Mirage Perfumes, на главную">
          <img src={logoMark} alt="" width="20" height="37" />
          <span className="brand__name">Mirage</span>
        </Link>

        <nav id="main-nav" className={`nav ${menuOpen ? 'nav--open' : ''}`} aria-label="Основное меню">
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} onClick={() => setOpenOnPage(null)}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions">
          <button type="button" className="icon-btn" aria-label="Поиск" onClick={() => setSearchOpen(true)}><SearchIcon /></button>
          <Link to="/favorites" className="icon-btn" aria-label={`Избранное: ${ids.length}`}>
            <HeartIcon filled={ids.length > 0} />
          </Link>
          <button type="button" className="icon-btn" aria-label={`Корзина, товаров: ${count}`} onClick={() => setDrawerOpen(true)}>
            <BagIcon />
            {count > 0 && <span className="count" key={count}>{count}</span>}
          </button>
          <button
            type="button"
            className="icon-btn header__menu"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setOpenOnPage(menuOpen ? null : pathname)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
