import { Card, CardHeader, CardTitle } from '@agentage/components/card';
import type { DocNavEntry } from '../lib/docs/nav.js';

type Props = { prev?: DocNavEntry; next?: DocNavEntry; go: (path: string) => void };

const Link = ({
  e,
  eyebrow,
  go,
  right,
}: {
  e: DocNavEntry;
  eyebrow: string;
  go: Props['go'];
  right?: boolean;
}) => (
  <Card interactive padding="md" className={`relative ${right ? 'col-start-2 text-right' : ''}`}>
    <CardHeader className="grid-cols-1">
      <p className="m-0 text-xs text-muted-foreground">{eyebrow}</p>
      <CardTitle>
        <button
          type="button"
          data-card-activator
          className="cursor-pointer font-semibold outline-none [text-align:inherit] after:absolute after:inset-0"
          onClick={() => go(e.slug)}
        >
          {e.label}
        </button>
      </CardTitle>
    </CardHeader>
  </Card>
);

// Previous and next page at the end of a page, in the order of the navigation.
export const Pager = ({ prev, next, go }: Props) =>
  prev || next ? (
    <nav aria-label="Previous and next page" className="grid grid-cols-2 gap-3 pt-8">
      {prev && <Link e={prev} eyebrow="Previous" go={go} />}
      {next && <Link e={next} eyebrow="Next" go={go} right />}
    </nav>
  ) : null;
