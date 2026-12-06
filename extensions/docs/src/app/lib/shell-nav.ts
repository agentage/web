import type { NavSection } from '@agentage/extension/app';

type NavShell = { setNav?: (groups: NavSection[] | null) => void };

// Goes away when the kit release has setNav in AppShell; an old shell has no setNav.
export const setShellNav = (shell: object, groups: NavSection[] | null): void => {
  const { setNav } = shell as NavShell;
  if (typeof setNav === 'function') setNav(groups);
};
