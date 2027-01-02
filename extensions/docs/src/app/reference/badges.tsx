import { Badge } from '@agentage/components/badge';

export const LockIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

/** The mark of a page, a route or a tool that only an admin sees. */
export const AdminBadge = ({ text = 'admin' }: { text?: string }) => (
  <Badge variant="outline-warning" className="shrink-0 gap-1">
    <LockIcon />
    {text}
  </Badge>
);

export const ScopeBadge = ({ scope, admin }: { scope: string; admin: boolean }) =>
  admin ? (
    <AdminBadge text={scope} />
  ) : (
    <Badge variant="outline" className="shrink-0">
      {scope}
    </Badge>
  );
