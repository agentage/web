import { useRef, useState } from 'react';
import type { RefRoute } from '../../lib/docs/reference/reference.types.js';
import { requestPath, type RequestValues } from '../../lib/docs/reference/request.js';
import { callHost, type HostAnswer } from '../host-call.js';

export type SendState =
  | { step: 'ready' | 'confirm' | 'sending' }
  | { step: 'answered'; answer: HostAnswer }
  | { step: 'failed' };

const answerOf = async (route: RefRoute, values: RequestValues): Promise<SendState> => {
  try {
    const body = route.body ? values.body : undefined;
    const answer = await callHost(route.method, requestPath(route, values), body);
    return { step: 'answered', answer };
  } catch {
    return { step: 'failed' };
  }
};

/** The steps of Send: a call that is not a GET waits for one more click. */
export const useSend = (route: RefRoute, values: RequestValues) => {
  const [state, setState] = useState<SendState>({ step: 'ready' });
  // An answer that comes after a new edit or a new call belongs to an old request.
  const round = useRef(0);
  const call = async () => {
    const mine = ++round.current;
    setState({ step: 'sending' });
    const next = await answerOf(route, values);
    if (mine === round.current) setState(next);
  };
  const send = () => {
    if (route.method !== 'GET' && state.step !== 'confirm') setState({ step: 'confirm' });
    else void call();
  };
  const reset = () => {
    round.current += 1;
    setState({ step: 'ready' });
  };
  return { state, send, reset };
};
