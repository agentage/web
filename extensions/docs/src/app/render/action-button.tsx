import { Button } from '@agentage/components/button';
import { CodeBlock } from '@agentage/components/code-block';
import { CopyButton } from '@agentage/components/copy-button';
import type { DocAction } from '../../lib/docs/types.js';

// The library has no size above 28 px; the one main button of a page needs a larger touch area.
const SIZE = 'h-10 self-start px-4 text-sm';

const CopyAction = ({ command, label }: { command: string; label: string }) => (
  <div className="flex min-w-0 flex-col gap-3">
    <CopyButton variant="default" size="md" className={SIZE} text={command} label={label} />
    <CodeBlock code={command} language="bash" wrap showCopy={false} />
  </div>
);

/** The main button of a page: a link to the client, or the command to copy with its text below. */
export const ActionButton = ({ action }: { action: DocAction }) => {
  if (action.type === 'copy') return <CopyAction command={action.command} label={action.label} />;
  const web = action.href.startsWith('https:');
  return (
    <Button asChild className={SIZE}>
      <a href={action.href} {...(web && { target: '_blank', rel: 'noopener noreferrer' })}>
        {action.label}
      </a>
    </Button>
  );
};
