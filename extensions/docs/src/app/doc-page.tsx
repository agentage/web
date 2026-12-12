import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@agentage/components/breadcrumb';
import type { DocPage } from '../lib/docs/types.js';
import { DocMarkdown } from './render/doc-markdown.js';
import { BlockView } from './render/blocks.js';
import { Pager } from './pager.js';
import { groupOf, neighboursOf } from './route.js';

type Go = (path: string) => void;

const Crumbs = ({ page, go }: { page: DocPage; go: Go }) => (
  <Breadcrumb aria-label="Breadcrumb">
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink
          href="/docs"
          onClick={(e) => {
            e.preventDefault();
            go('');
          }}
        >
          Docs
        </BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>{groupOf(page.slug)}</BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>{page.title}</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);

// One live page: breadcrumb, h1, lede, sections with the ids of the live anchors, previous and next.
export const DocPageView = ({ page, go }: { page: DocPage; go: Go }) => (
  <article className="flex max-w-3xl min-w-0 flex-col gap-4">
    {page.slug !== '' && <Crumbs page={page} go={go} />}
    <h1 className="m-0 text-3xl font-semibold tracking-tight">{page.title}</h1>
    <DocMarkdown go={go} className="min-w-0 text-muted-foreground">
      {page.lede}
    </DocMarkdown>
    {page.sections.map((s) => (
      <section key={s.id} id={s.id} className="flex scroll-mt-28 min-w-0 flex-col gap-3 pt-4">
        <h2 className="m-0 text-xl font-semibold">{s.title}</h2>
        {s.blocks.map((b, i) => (
          <BlockView key={i} block={b} go={go} />
        ))}
      </section>
    ))}
    <Pager {...neighboursOf(page.slug)} go={go} />
  </article>
);
