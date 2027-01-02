import { Card, CardDescription, CardHeader, CardTitle } from '@agentage/components/card';
import type { DocCard } from '../../lib/docs/types.js';
import { isPlainClick } from '../plain-click.js';

type Go = (path: string) => void;

const PageLink = ({ card, go }: { card: DocCard; go: Go }) => (
  <a
    href={`/docs/${card.slug}`}
    data-card-activator
    className="text-inherit no-underline outline-none after:absolute after:inset-0"
    onClick={(e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      go(card.slug);
    }}
  >
    {card.title}
  </a>
);

const PageCard = ({ card, go }: { card: DocCard; go: Go }) => (
  <Card interactive className="relative h-full">
    <CardHeader className="grid-cols-1">
      <CardTitle>
        <PageLink card={card} go={go} />
      </CardTitle>
      <CardDescription>{card.note}</CardDescription>
    </CardHeader>
  </Card>
);

/** Cards that open a page each: two in a row on a phone, three on a wide screen. */
export const CardGrid = ({ cards, go }: { cards: DocCard[]; go: Go }) => (
  <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
    {cards.map((c) => (
      <li key={c.slug} className="min-w-0">
        <PageCard card={c} go={go} />
      </li>
    ))}
  </ul>
);
