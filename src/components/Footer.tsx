import { Link, useLocation } from 'react-router-dom';
import { SITE } from '../config/site';
import { whatsappLink } from '../services/orderService';
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from './Icons';

const LINKS = [
  { to: '/catalog', label: 'Каталог ароматов' },
  { to: '/finder', label: 'Подбор аромата' },
  { to: '/delivery', label: 'Доставка и оплата' },
  { to: '/contacts', label: 'О нас и контакты' },
];

const YEAR = new Date().getFullYear();

export function Footer() {
  // At checkout nothing should compete with the order button.
  const short = useLocation().pathname === '/cart';
  return (
    <footer className={`footer ${short ? 'footer--short' : ''}`}>
      <div className="container">
        {!short && <div className="footer__ask">
          <h2>Не нашли свой аромат?</h2>
          <div>
            <p>Напишите название или просто опишите, что любите. Подскажем и проверим наличие.</p>
            <a className="btn btn--gold" href={whatsappLink('Здравствуйте! Помогите выбрать аромат.')} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={20} /> Написать в WhatsApp
            </a>
          </div>
        </div>}

        <div className="footer__grid">
          <nav aria-label="Меню в подвале">
            <ul>{LINKS.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
          </nav>
          <ul>
            <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} /> {SITE.phoneDisplay}</a></li>
            <li><a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer"><InstagramIcon size={18} /> {SITE.instagramHandle}</a></li>
            <li><a href={SITE.telegramUrl} target="_blank" rel="noopener noreferrer"><TelegramIcon size={18} /> Telegram-канал</a></li>
          </ul>
          <address>
            Самовывоз по договорённости:<br />{SITE.city}, {SITE.pickupAddress}
            <br /><br />
            Доставка {SITE.delivery.area}:<br />бесплатно, {SITE.delivery.time}
          </address>
        </div>
        <p className="footer__legal">© {YEAR} {SITE.name}. Названия брендов принадлежат их владельцам.</p>
      </div>
      {!short && <p className="footer__word" aria-hidden="true">Mirage</p>}
    </footer>
  );
}
