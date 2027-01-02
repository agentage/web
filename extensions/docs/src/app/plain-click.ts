import type { MouseEvent } from 'react';

/** False for a click that asks the browser for a new tab or window. */
export const isPlainClick = (e: MouseEvent): boolean =>
  !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0);
