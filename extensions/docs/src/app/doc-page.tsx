import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@agentage/components/breadcrumb';
import { groupOf, parentOf } from '../lib/docs/nav.js';
import type { DocPage } from '../lib/docs/types.js';
import { ActionButton } from './render/action-button.js';
import { DocMarkdown } from './render/doc-markdown.js';
import { BlockView } from './render/blocks.js';
import { Pager } from './pager.js';
import { neighboursOf } from './route.js';

type Go = (path: string) => void;

const CrumbLink = ({ slug, label, go }: { slug: string; label: string; go: Go }) => (
  <>
    <BreadcrumbItem>
      <BreadcrumbLink
        href={slug ? `/docs/${slug}` : '/docs'}
        onClick={(e) => {
          e.preventDefault();
          go(slug);
        }}
      >
        {label}
      </BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
  </>
);

const Crumbs = ({ page, go }: { page: DocPage; go: Go }) => {
  const parent = parentOf(page.slug);
  return (
    <Breadcrumb aria-label="Breadcrumb">
      <BreadcrumbList>
        <CrumbLink slug="" label="Docs" go={go} />
        <BreadcrumbItem>{groupOf(page.slug)}</BreadcrumbItem>
        <BreadcrumbSeparator />
        {parent && <CrumbLink {...parent} go={go} />}
        <BreadcrumbItem>
          <BreadcrumbPage>{page.title}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
};

// One live page: breadcrumb, h1, lede, sections with the ids of the live anchors, previous and next.
export const DocPageView = ({ page, go }: { page: DocPage; go: Go }) => (
  <article className="flex max-w-3xl min-w-0 flex-col gap-4">
    {page.slug !== '' && <Crumbs page={page} go={go} />}
    <h1 className="m-0 text-3xl font-semibold tracking-tight">{page.title}</h1>
    <DocMarkdown go={go} className="min-w-0 text-muted-foreground">
      {page.lede}
    </DocMarkdown>
    {page.action && <ActionButton action={page.action} />}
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
