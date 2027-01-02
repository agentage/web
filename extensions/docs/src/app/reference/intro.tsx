import { Alert } from '@agentage/components/alert';
import { Card, CardDescription, CardHeader, CardTitle } from '@agentage/components/card';
import type { RefExtension } from '../../lib/docs/reference/reference.types.js';
import { INTRO_HEAD, referenceSlug } from '../../lib/docs/reference/sources.js';
import {
  AUTH_SECTION,
  countText,
  summaryText,
  TRY_SECTION,
} from '../../lib/docs/reference/texts.js';
import type { DocSection } from '../../lib/docs/types.js';
import { BlockView } from '../render/blocks.js';
import { Label } from '../render/rows.js';
import { AdminBadge } from './badges.js';

type Go = (path: string) => void;
type Props = { extensions: RefExtension[]; go: Go };

const ExtensionCard = ({ extension, go }: { extension: RefExtension; go: Go }) => (
  <Card interactive padding="md" className="relative">
    <CardHeader className="grid-cols-1">
      <CardTitle className="flex items-center gap-2">
        <button
          type="button"
          data-card-activator
          className="cursor-pointer font-semibold outline-none [text-align:inherit] after:absolute after:inset-0"
          onClick={() => go(referenceSlug(extension.id))}
        >
          {extension.label}
        </button>
        {extension.admin && <AdminBadge />}
      </CardTitle>
      <CardDescription>{extension.text}</CardDescription>
      <p className="m-0 text-xs text-muted-foreground">{summaryText(extension)}</p>
    </CardHeader>
  </Card>
);

const HostGroup = ({ host, extensions, go }: Props & { host: string }) => (
  <div>
    <Label>
      <span className="font-mono normal-case">{host}</span>
    </Label>
    <div className="grid gap-3 sm:grid-cols-2">
      {extensions
        .filter((e) => e.host === host)
        .map((e) => (
          <ExtensionCard key={e.id} extension={e} go={go} />
        ))}
    </div>
  </div>
);

const Section = ({ section, go }: { section: DocSection; go: Go }) => (
  <section id={section.id} className="flex min-w-0 scroll-mt-28 flex-col gap-3 pt-4">
    <h2 className="m-0 text-xl font-semibold">{section.title}</h2>
    {section.blocks.map((b, i) => (
      <BlockView key={i} block={b} go={go} />
    ))}
  </section>
);

const totals = (extensions: RefExtension[]): string => {
  const routes = extensions.reduce((n, e) => n + e.routes.length, 0);
  const tools = extensions.reduce((n, e) => n + e.tools.length, 0);
  const counts = [
    countText(extensions.length, 'extension page'),
    countText(routes, 'REST route'),
    countText(tools, 'MCP tool'),
  ];
  return counts.join(', ');
};

const adminText = (extensions: RefExtension[]): string => {
  const pages = extensions.filter((e) => e.admin).length;
  const routes = extensions.flatMap((e) => e.routes).filter((r) => r.admin).length;
  return `Your users see no page of this reference. ${countText(pages, 'page')} and ${countText(routes, 'route')} with the lock need the admin role.`;
};

export const Intro = ({ extensions, go }: Props) => (
  <article className="flex max-w-3xl min-w-0 flex-col gap-4">
    <h1 className="m-0 text-3xl font-semibold tracking-tight">{INTRO_HEAD.title}</h1>
    <p className="m-0 text-muted-foreground">{INTRO_HEAD.lede}</p>
    <Alert role="note" variant="warning" title="Only an admin sees the API reference">
      {adminText(extensions)}
    </Alert>
    <p className="m-0 text-sm">{totals(extensions)}.</p>
    <section id="extensions" className="scroll-mt-28 pt-4">
      <h2 className="m-0 text-xl font-semibold">Extensions</h2>
      {[...new Set(extensions.map((e) => e.host))].map((host) => (
        <HostGroup key={host} host={host} extensions={extensions} go={go} />
      ))}
    </section>
    <Section section={AUTH_SECTION} go={go} />
    <Section section={TRY_SECTION} go={go} />
  </article>
);
