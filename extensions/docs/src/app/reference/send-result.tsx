import { Alert } from '@agentage/components/alert';
import { Badge } from '@agentage/components/badge';
import { CodeBlock } from '@agentage/components/code-block';
import type { RefExtension } from '../../lib/docs/reference/reference.types.js';
import { Label } from '../render/rows.js';
import { answerText, isNotServed } from './answer-text.js';
import type { HostAnswer } from '../host-call.js';
import type { SendState } from './use-send.js';

const NotServed = ({ extension }: { extension: RefExtension }) => (
  <Alert role="status" variant="info" title="Not available from this page">
    {`This docs host does not forward this call to the ${extension.label} API. Use the cURL call: it goes to ${extension.host}.`}
  </Alert>
);

const Answer = ({ answer }: { answer: HostAnswer }) => (
  <div role="status">
    <Label>Answer</Label>
    <p className="m-0 mb-2 flex items-center gap-2 text-xs text-muted-foreground">
      <Badge variant={answer.status < 400 ? 'success' : 'destructive'}>{answer.status}</Badge>
      {answer.ms} ms
    </p>
    <CodeBlock
      code={answerText(answer)}
      language={answer.contentType.includes('json') ? 'json' : 'text'}
    />
  </div>
);

type Props = { extension: RefExtension; state: SendState };

export const SendResult = ({ extension, state }: Props) => {
  if (state.step === 'failed')
    return (
      <Alert variant="destructive" title="No answer">
        The host did not answer. Examine your connection, then send the call again.
      </Alert>
    );
  if (state.step !== 'answered') return null;
  if (isNotServed(state.answer)) return <NotServed extension={extension} />;
  return <Answer answer={state.answer} />;
};
