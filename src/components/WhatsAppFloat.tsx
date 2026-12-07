/** Round WhatsApp button fixed to the bottom-right corner on every page. */
import { whatsappLink } from '../services/orderService';
import { WhatsAppIcon } from './Icons';

export function WhatsAppFloat() {
  return (
    <a
      className="wa-float"
      href={whatsappLink('Здравствуйте! Хочу проконсультироваться по ароматам.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Написать нам в WhatsApp"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
