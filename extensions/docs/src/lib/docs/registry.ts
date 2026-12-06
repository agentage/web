import type { DocPage } from './types.js';
import { overviewDoc } from './content/overview.js';

// The order of the live registry; the overview has the slug ''.
export const PAGES: DocPage[] = [overviewDoc];

export const getDoc = (slug: string): DocPage | undefined => PAGES.find((p) => p.slug === slug);
