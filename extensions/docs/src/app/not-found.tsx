import { Button } from '@agentage/components/button';
import { EmptyState } from '@agentage/components/empty-state';

export const NotFound = ({ go }: { go: (path: string) => void }) => (
  <EmptyState
    title="Not found"
    description="This page does not exist, or your account cannot see it."
    action={
      <Button variant="outline" onClick={() => go('')}>
        Go to the docs
      </Button>
    }
  />
);
