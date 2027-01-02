import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@agentage/components/breadcrumb';
import { InlineCode } from '@agentage/components/code-block';
import {
  DescriptionDetail,
  DescriptionList,
  DescriptionTerm,
} from '@agentage/components/description-list';
import type { ReactNode } from 'react';
import type { RefExtension } from '../../lib/docs/reference/reference.types.js';
import { baseUrlOf, contractUrlOf, headOf, INTRO_HEAD } from '../../lib/docs/reference/sources.js';
import { REFERENCE_SLUG } from '../../lib/docs/reference/slug.js';
import { scopesOf } from '../../lib/docs/reference/texts.js';
import { AdminBadge } from './badges.js';
import { RouteList } from './route-list.js';
import { ToolRows } from './tool-rows.js';

type Props = { extension: RefExtension; go: (path: string) => void };

const IntroLink = ({ go }: Pick<Props, 'go'>) => (
  <BreadcrumbLink
    href={`/docs/${REFERENCE_SLUG}`}
    onClick={(e) => {
      e.preventDefault();
      go(REFERENCE_SLUG);
    }}
  >
    {INTRO_HEAD.title}
  </BreadcrumbLink>
);

const Crumbs = ({ extension, go }: Props) => (
  <Breadcrumb aria-label="Breadcrumb">
    <BreadcrumbList>
      <BreadcrumbItem>
        <IntroLink go={go} />
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>{extension.label}</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);

const Scopes = ({ scopes }: { scopes: string[] }) =>
  scopes.length
    ? scopes.map((s) => <InlineCode key={s}>{s}</InlineCode>)
    : 'None. Every route is public.';

const Facts = ({ extension }: { extension: RefExtension }) => (
  <DescriptionList>
    <DescriptionTerm>Base URL</DescriptionTerm>
    <DescriptionDetail mono copy={baseUrlOf(extension)} className="break-all">
      {baseUrlOf(extension)}
    </DescriptionDetail>
    <DescriptionTerm>Version</DescriptionTerm>
    <DescriptionDetail mono>{extension.version}</DescriptionDetail>
    <DescriptionTerm>Scopes</DescriptionTerm>
    <DescriptionDetail className="flex flex-wrap gap-1">
      <Scopes scopes={scopesOf(extension)} />
    </DescriptionDetail>
    <DescriptionTerm>Contract</DescriptionTerm>
    <DescriptionDetail href={contractUrlOf(extension)}>openapi.json</DescriptionDetail>
  </DescriptionList>
);

const Part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={id} className="flex min-w-0 scroll-mt-28 flex-col gap-3 pt-4">
    <h2 className="m-0 text-xl font-semibold">{title}</h2>
    {children}
  </section>
);

export const ExtensionPage = ({ extension, go }: Props) => (
  <article className="flex max-w-3xl min-w-0 flex-col gap-4">
    <Crumbs extension={extension} go={go} />
    <div className="flex flex-wrap items-center gap-3">
      <h1 className="m-0 text-3xl font-semibold tracking-tight">{headOf(extension).title}</h1>
      {extension.admin && <AdminBadge text="admin only" />}
    </div>
    <p className="m-0 text-muted-foreground">{extension.text}</p>
    <Facts extension={extension} />
    <Part id="routes" title="Routes">
      <RouteList extension={extension} />
    </Part>
    {extension.tools.length > 0 && (
      <Part id="tools" title="MCP tools">
        <ToolRows tools={extension.tools} />
      </Part>
    )}
  </article>
);
