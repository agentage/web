import { SearchField } from '@agentage/components/search-field';
import { ToggleGroup } from '@agentage/components/toggle-group';
import { useState } from 'react';
import type {
  RefExtension,
  RefRoute,
  RouteScope,
} from '../../lib/docs/reference/reference.types.js';
import { RouteRow } from './route-row.js';

type Filter = 'all' | RouteScope;
const ORDER: RouteScope[] = ['public', 'optional', 'read', 'write', 'admin'];

const matches = (route: RefRoute, query: string, scope: Filter): boolean =>
  (scope === 'all' || route.scope === scope) &&
  `${route.method} ${route.path} ${route.summary}`
    .toLowerCase()
    .includes(query.trim().toLowerCase());

const optionsOf = (routes: RefRoute[]) => [
  { value: 'all' as Filter, label: 'All scopes' },
  ...ORDER.filter((s) => routes.some((r) => r.scope === s)).map((s) => ({
    value: s as Filter,
    label: s,
  })),
];

// The scope and the text that the reader picked, and the routes that fit them.
const useFilter = (routes: RefRoute[]) => {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Filter>('all');
  const options = optionsOf(routes);
  // The admin view can go off while its scope is picked.
  const scope = options.some((o) => o.value === picked) ? picked : 'all';
  const shown = routes.filter((r) => matches(r, query, scope));
  return { query, setQuery, scope, setPicked, options, shown };
};

type BarProps = Omit<ReturnType<typeof useFilter>, 'shown'> & { label: string };

const FilterBar = ({ label, query, setQuery, scope, setPicked, options }: BarProps) => (
  <div className="flex flex-wrap items-center gap-2">
    <SearchField
      className="min-w-52 flex-1"
      aria-label={`Filter the routes of ${label}`}
      placeholder="Filter the routes"
      value={query}
      onValueChange={setQuery}
    />
    {options.length > 2 && (
      <ToggleGroup
        {...{ variant: 'segmented', value: scope, onValueChange: setPicked, options }}
        aria-label="Scope"
      />
    )}
  </div>
);

export const RouteList = ({ extension }: { extension: RefExtension }) => {
  const { shown, ...filter } = useFilter(extension.routes);
  return (
    <>
      <FilterBar label={extension.label} {...filter} />
      <div className="flex flex-col gap-2">
        {shown.map((r) => (
          <RouteRow key={`${r.method} ${r.path}`} extension={extension} route={r} />
        ))}
        {!shown.length && (
          <p className="m-0 text-sm text-muted-foreground">No route matches this filter.</p>
        )}
      </div>
    </>
  );
};
