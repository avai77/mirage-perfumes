/**
 * SCENT FINDER: four short questions, then three perfumes with reasons.
 * Answers live in the page address, so "Back" returns to the previous
 * question and a result can be shared. The matching is in lib/scent.ts.
 */
import { Link, useSearchParams } from 'react-router-dom';
import { WhatsAppIcon } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { useProducts } from '../context/hooks';
import { FAMILIES, FAMILY_IDS, findScents, type FinderAnswers, type FinderMatch } from '../lib/scent';
import { whatsappLink } from '../services/orderService';
import type { Vibe } from '../types/product';
import { formatPrice, VIBE_LABELS } from '../utils/format';

interface Question {
  key: keyof FinderAnswers;
  title: string;
  options: { value: string; label: string; hint?: string }[];
}

const QUESTIONS: Question[] = [
  {
    key: 'family',
    title: 'Что вам ближе?',
    options: FAMILY_IDS.map((f) => ({ value: f, label: FAMILIES[f].label, hint: FAMILIES[f].hint })),
  },
  {
    key: 'gender',
    title: 'Для кого выбираем?',
    options: [
      { value: 'female', label: 'Для неё' },
      { value: 'male', label: 'Для него' },
      { value: 'any', label: 'Неважно', hint: 'покажем все' },
    ],
  },
  {
    key: 'vibe',
    title: 'Когда носить?',
    options: (Object.keys(VIBE_LABELS) as Vibe[]).map((v) => ({ value: v, label: VIBE_LABELS[v].title })),
  },
  {
    key: 'budget',
    title: 'Какой бюджет?',
    options: [
      { value: '4000', label: `До ${formatPrice(4000)}` },
      { value: '8000', label: `До ${formatPrice(8000)}` },
      { value: '0', label: 'Любой' },
    ],
  },
];

export function FinderPage() {
  const products = useProducts();
  const [params, setParams] = useSearchParams();

  // Keep only answers that really exist among the options.
  const chosen = QUESTIONS.map((q) => q.options.find((o) => o.value === params.get(q.key)));
  const step = chosen.findIndex((c) => !c);
  const question = QUESTIONS[step];

  if (question) {
    return (
      <div className="finder">
        <div className="container page finder__inner">
          <div className="finder__top">
            <p>Вопрос {step + 1} из {QUESTIONS.length}</p>
            <progress max={QUESTIONS.length} value={step} aria-label="Прогресс подбора" />
          </div>
          <h1 key={question.key}>{question.title}</h1>
          <ul className="answers">
            {question.options.map((o) => (
              <li key={o.value}>
                <button type="button" onClick={() => setParams((p) => { p.set(question.key, o.value); return p; }, { preventScrollReset: true })}>
                  {o.label}{o.hint && <span>{o.hint}</span>}
                </button>
              </li>
            ))}
          </ul>
          {step > 0 && (
            <button type="button" className="text-btn" onClick={() => setParams((p) => { p.delete(QUESTIONS[step - 1].key); return p; })}>
              Назад
            </button>
          )}
        </div>
      </div>
    );
  }

  const [family, gender, vibe, budget] = chosen.map((c) => c!.value);
  const matches = findScents(products, { family, gender, vibe, budget: Number(budget) } as FinderAnswers);
  const summary = [
    FAMILIES[family as keyof typeof FAMILIES].label.toLowerCase(),
    gender !== 'any' && chosen[1]!.label.toLowerCase(),
    chosen[2]!.label.toLowerCase(),
    budget !== '0' && chosen[3]!.label.toLowerCase(),
  ].filter(Boolean).join(', ');

  const exact = matches.filter((m) => !m.misses.length);
  const near = matches.filter((m) => m.misses.length);

  return (
    <div className="container page">
      <h1>{exact.length ? 'Вам могут подойти' : 'Точного совпадения нет'}</h1>
      <p className="lead">Вы выбрали: {summary}.</p>
      {exact.length > 0 && <Results matches={exact} />}
      {near.length > 0 && (
        <section className="near">
          <h2>Близко, но не совсем</h2>
          <Results matches={near} />
        </section>
      )}
      {!matches.length && <p className="lead">Попробуйте другой бюджет или напишите нам, подберём вместе.</p>}
      <div className="actions">
        <a className="btn btn--dark" href={whatsappLink(`Здравствуйте! Мой подбор на сайте: ${summary}. Что посоветуете?`)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={20} /> Посоветоваться в WhatsApp
        </a>
        <button type="button" className="btn btn--line" onClick={() => setParams({})}>Пройти заново</button>
        <Link to="/catalog" className="btn btn--line">Весь каталог</Link>
      </div>
    </div>
  );
}

function Results({ matches }: { matches: FinderMatch[] }) {
  return (
    <div className="grid grid--three">
      <h2 className="visually-hidden">Список ароматов</h2>
      {matches.map(({ product, reasons, misses }) => (
        <ProductCard
          key={product.id}
          product={product}
          sizes="(min-width: 700px) 33vw, 50vw"
          note={`Подходит: ${reasons.join('; ')}.${misses.length ? ` Но ${misses.join('; ')}.` : ''}`}
        />
      ))}
    </div>
  );
}
