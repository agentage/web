import { Alert } from '@agentage/components/alert';
import { Button } from '@agentage/components/button';
import { CodeBlock } from '@agentage/components/code-block';
import { CopyButton } from '@agentage/components/copy-button';
import { useAppHost } from '@agentage/extension/app';
import { useState } from 'react';
import type { RefExtension, RefRoute } from '../../lib/docs/reference/reference.types.js';
import {
  canTry,
  curlOf,
  missingFields,
  needsToken,
  startValues,
  type RequestValues,
} from '../../lib/docs/reference/request.js';
import { Label } from '../render/rows.js';
import { isJson, RequestForm } from './request-form.js';
import { SendResult } from './send-result.js';
import { useSend } from './use-send.js';

type Props = { extension: RefExtension; route: RefRoute };

const blockerOf = (route: RefRoute, values: RequestValues): string | null => {
  const missing = missingFields(route, values);
  if (missing.length) return `Fill ${missing.join(', ')} first.`;
  return route.body && !isJson(values.body) ? 'Correct the JSON first.' : null;
};

const SignIn = () => {
  const { signIn } = useAppHost();
  return (
    <Button className="self-start" onClick={signIn}>
      Sign in to try
    </Button>
  );
};

type Send = ReturnType<typeof useSend>;

const Confirm = ({ method, send }: { method: string; send: Send }) => (
  <Alert
    role="status"
    variant="warning"
    title="This call changes your real data"
    actions={
      <>
        <Button variant="destructive" onClick={send.send}>
          Confirm and send {method}
        </Button>
        <Button variant="outline" onClick={send.reset}>
          Cancel
        </Button>
      </>
    }
  />
);

const SendBar = ({ send, blocker }: { send: Send; blocker: string | null }) => (
  <div className="flex items-center gap-3">
    <Button onClick={send.send} disabled={!!blocker} pending={send.state.step === 'sending'}>
      Send
    </Button>
    {blocker && <span className="text-xs text-muted-foreground">{blocker}</span>}
  </div>
);

type ActionProps = { route: RefRoute; values: RequestValues; send: Send };

const Action = ({ route, values, send }: ActionProps) => {
  const { user } = useAppHost();
  if (needsToken(route) && !user) return <SignIn />;
  if (send.state.step === 'confirm') return <Confirm method={route.method} send={send} />;
  return <SendBar send={send} blocker={blockerOf(route, values)} />;
};

// The copy button of a code box shows only on hover, so a phone needs this one.
const CurlCall = ({ code }: { code: string }) => (
  <div>
    <div className="flex items-end justify-between">
      <Label>cURL</Label>
      <CopyButton text={code} label="Copy the cURL call" iconOnly />
    </div>
    <CodeBlock code={code} language="bash" showCopy={false} />
  </div>
);

// The call of an open row: the fields, the same call for a terminal, and Send.
export const TryIt = ({ extension, route }: Props) => {
  const [values, setValues] = useState(() => startValues(route));
  const send = useSend(route, values);
  const change = (next: RequestValues) => {
    setValues(next);
    send.reset();
  };
  const tryable = canTry(route);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {tryable && <Label>Try it</Label>}
      {tryable && <RequestForm route={route} values={values} onChange={change} />}
      <CurlCall code={curlOf(extension, route, values)} />
      {tryable && <Action route={route} values={values} send={send} />}
      <SendResult extension={extension} state={send.state} />
    </div>
  );
};
