import type { ActionItem } from '@agentage/extension/app';

const GitHubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

const NpmIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M0 5v5.5h4.4V11.5h3.1v-1h6.5V5H0zm1.2 1.1h2.2v3.3H2.3V7.2H1.2V6.1zm3.4 0h3.3v4.4H6.8V7.2H5.7v3.3H4.6V6.1zm4.5 0h5.7v3.3h-1.1V7.2h-1.1v2.2H11.5V7.2h-1.1v2.2H9.1V6.1z" />
  </svg>
);

// The top bar commands of the catalog: pinned links, so the shell draws real anchors.
export const HEADER_ACTIONS: ActionItem[] = [
  {
    label: 'npm',
    icon: <NpmIcon />,
    href: 'https://www.npmjs.com/package/@agentage/components',
    pinned: true,
  },
  {
    label: 'GitHub',
    icon: <GitHubIcon />,
    href: 'https://github.com/agentage/components',
    pinned: true,
  },
];
