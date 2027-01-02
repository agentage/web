import { Switch } from '@agentage/components/switch';
import { Region } from '@agentage/extension/app';
import { lazy, Suspense } from 'react';

// Only an admin with the switch on loads the names of the reference pages.
const AdminRows = lazy(() => import('./reference/admin-rows.js'));

type Props = {
  slug: string;
  query: string;
  on: boolean;
  onChange: (on: boolean) => void;
  go: (path: string) => void;
};

const ViewSwitch = ({ on, onChange }: Pick<Props, 'on' | 'onChange'>) => (
  <div className="flex items-center justify-between gap-2 px-2.5 py-1 text-ui">
    <label htmlFor="docs-api-reference" className="cursor-pointer">
      API reference
    </label>
    <Switch
      id="docs-api-reference"
      className="cursor-pointer"
      checked={on}
      onCheckedChange={onChange}
    />
  </div>
);

// In the navigation, because the docs shell hides the commands of setActions on a phone.
export const AdminNav = ({ slug, query, on, onChange, go }: Props) => (
  <Region name="nav">
    <div className="mt-3 border-t border-border pt-3">
      <ViewSwitch on={on} onChange={onChange} />
      {on && (
        <Suspense fallback={null}>
          <AdminRows slug={slug} query={query} go={go} />
        </Suspense>
      )}
    </div>
  </Region>
);
