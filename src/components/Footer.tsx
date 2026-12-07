import { Link } from 'react-router-dom';
import { SITE } from '../config/site';
import { whatsappLink } from '../services/orderService';
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from './Icons';

/** Current year for the copyright line (calculated once when the site loads). */
const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <p className="site-footer__logo">Mirage</p>
          <p className="site-footer__tagline">{SITE.tagline}</p>
          <div className="socials">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <WhatsAppIcon size={22} />
            </a>
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href={SITE.telegramUrl} target="_blank" rel="noopener noreferrer" aria-label="Telegram">
              <TelegramIcon />
            </a>
          </div>
        </div>

        <nav aria-label="Меню в подвале">
          <h2 className="site-footer__title">Покупателям</h2>
          <ul>
            <li><Link to="/catalog">Каталог ароматов</Link></li>
            <li><Link to="/delivery">Доставка и оплата</Link></li>
            <li><Link to="/contacts">О нас и контакты</Link></li>
            <li><Link to="/cart">Корзина</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="site-footer__title">Контакты</h2>
          <address>
            <p>
              WhatsApp:{' '}
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                {SITE.phoneDisplay}
              </a>
            </p>
            <p>
              Instagram:{' '}
              <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
                {SITE.instagramHandle}
              </a>
            </p>
            <p>Самовывоз: {SITE.city}, {SITE.pickupAddress} (по договорённости)</p>
            <p>Бесплатная доставка {SITE.delivery.area}, {SITE.delivery.time}</p>
          </address>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <p>© {YEAR} Mirage Perfumes</p>
      </div>
    </footer>
  );
}
