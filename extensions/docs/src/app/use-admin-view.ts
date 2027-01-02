import { useAppHost } from '@agentage/extension/app';
import { useEffect, useState } from 'react';
import { readRole } from './host-call.js';

const KEY = 'agentage.docs.api-reference';

const stored = (): boolean => {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
};

const store = (on: boolean): void => {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // A browser that refuses the storage keeps the choice for this page only.
  }
};

// Null while the role is read.
const useIsAdmin = (): boolean | null => {
  const { host, user } = useAppHost();
  const [seen, setSeen] = useState<{ id: string; admin: boolean } | null>(null);
  const local = host.kind === 'local';
  const id = user?.id;
  useEffect(() => {
    if (local || !id) return;
    let live = true;
    const take = (admin: boolean) => live && setSeen({ id, admin });
    readRole().then(
      (role) => take(role === 'admin'),
      () => take(false)
    );
    return () => void (live = false);
  }, [local, id]);
  if (!id) return false;
  // A local host has no roles: its one user counts as admin, so the owner can review the reference there.
  if (local) return true;
  return seen?.id === id ? seen.admin : null;
};

/** The switch of the API reference: who sees it, and if it is on. It hides pages; each host decides who may call. */
export const useAdminView = () => {
  const isAdmin = useIsAdmin();
  const [on, setOn] = useState(stored);
  const set = (next: boolean) => {
    store(next);
    setOn(next);
  };
  return { pending: on && isAdmin === null, canSwitch: isAdmin === true, on: on && !!isAdmin, set };
};
