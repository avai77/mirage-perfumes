/** ABOUT & CONTACTS PAGE */
import logo from '../assets/logo.webp';
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from '../components/Icons';
import { SITE } from '../config/site';
import { whatsappLink } from '../services/orderService';

const CONTACTS = [
  { icon: <WhatsAppIcon size={26} />, label: 'WhatsApp', value: SITE.phoneDisplay, href: whatsappLink() },
  { icon: <InstagramIcon size={26} />, label: 'Instagram', value: SITE.instagramHandle, href: SITE.instagramUrl },
  { icon: <TelegramIcon size={26} />, label: 'Telegram', value: 'Канал с ассортиментом', href: SITE.telegramUrl },
];

export function ContactsPage() {
  return (
    <div className="about">
      <div className="about__logo"><img src={logo} alt="Логотип Mirage Perfumes" width="560" height="508" /></div>
      <div className="about__text">
        <h1>О нас и контакты</h1>
        <p>
          Mirage Perfumes продаёт нишевую и дизайнерскую парфюмерию в Бишкеке и отправляет её по всему Кыргызстану.
          В каталоге и классика Dior и Chanel, и восточные ароматы Lattafa.
        </p>
        <p>Не знаете, что выбрать? Напишите, какие ароматы вам нравятся. Подскажем для себя или в подарок.</p>
        <ul className="contacts">
          {CONTACTS.map((c) => (
            <li key={c.label}>
              <a href={c.href} target="_blank" rel="noopener noreferrer">{c.icon}<span>{c.label}</span><strong>{c.value}</strong></a>
            </li>
          ))}
        </ul>
        <p className="muted">Самовывоз: {SITE.city}, {SITE.pickupAddress}. Шоурума нет, время встречи согласуем в WhatsApp.</p>
      </div>
    </div>
  );
}
