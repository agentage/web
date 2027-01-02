import { Badge } from '@agentage/components/badge';
import { Fragment } from 'react';
import type { RefExtension, RefRoute } from '../../lib/docs/reference/reference.types.js';
import { METHOD } from '../render/rows.js';
import { RouteDetail } from './route-detail.js';
import { Row } from '../render/row.js';
import { ScopeBadge } from './badges.js';

type Props = { extension: RefExtension; route: RefRoute };

const MethodBadge = ({ method }: Pick<RefRoute, 'method'>) => (
  <Badge variant={METHOD[method]} className="w-15 shrink-0 justify-center">
    {method}
  </Badge>
);

// The path breaks at a slash; a phone drops the prefix, which is the base URL of the page.
const PathText = ({ id, path }: { id: string; path: string }) => {
  const prefix = `/api/${id}`;
  const [, ...parts] = path.slice(prefix.length).split('/');
  return (
    <>
      <span className="text-muted-foreground group-hover/row:text-accent-foreground max-sm:hidden">
        {prefix}
      </span>
      {parts.map((part, i) => (
        <Fragment key={i}>
          <wbr />/{part}
        </Fragment>
      ))}
    </>
  );
};

export const RouteRow = ({ extension, route }: Props) => (
  <Row
    badge={<MethodBadge method={route.method} />}
    name={<PathText id={extension.id} path={route.path} />}
    summary={route.summary}
    status={<ScopeBadge scope={route.scope} admin={route.admin} />}
  >
    <RouteDetail extension={extension} route={route} />
  </Row>
);
