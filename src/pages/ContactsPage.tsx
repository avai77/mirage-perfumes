/** ABOUT & CONTACTS PAGE */
import logo from '../assets/logo.webp';
import { usePageTitle } from '../components/usePageTitle';
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from '../components/Icons';
import { SITE } from '../config/site';
import { whatsappLink } from '../services/orderService';

export function ContactsPage() {
  usePageTitle('О нас и контакты');
  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <p className="eyebrow">Mirage Perfumes</p>
          <h1 className="page-hero__title">О нас и контакты</h1>
        </div>
      </div>

      <div className="container section about">
        <div className="about__text">
          <h2 className="section__title">Ароматы, которые запоминаются</h2>
          <p>
            Mirage Perfumes — магазин нишевой и дизайнерской парфюмерии в Бишкеке. Мы собрали в одном месте
            ароматы мировых домов: от классики Dior и Chanel до восточных хитов Lattafa.
          </p>
          <p>
            Поможем подобрать аромат для себя или в подарок, ответим на вопросы в WhatsApp и бесплатно доставим
            заказ в любой город Кыргызстана за {SITE.delivery.time}.
          </p>

          <ul className="contact-list">
            <li>
              <WhatsAppIcon size={22} />
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">{SITE.phoneDisplay}</a>
            </li>
            <li>
              <InstagramIcon />
              <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">{SITE.instagramHandle}</a>
            </li>
            <li>
              <TelegramIcon />
              <a href={SITE.telegramUrl} target="_blank" rel="noopener noreferrer">Telegram-канал с ассортиментом</a>
            </li>
          </ul>
          <p className="note">
            Самовывоз: {SITE.city}, {SITE.pickupAddress}. Шоурума нет, время встречи согласуем в WhatsApp.
          </p>
        </div>
        <div className="about__logo">
          <img src={logo} alt="Логотип Mirage Perfumes" width="560" height="508" loading="lazy" />
        </div>
      </div>
    </div>
  );
}
