import { download, type ApiContext } from '@agentage/extension';

const PLAIN = 'text/plain; charset=utf-8';
// The robots.txt of the old components site; the old site answers 404 for /llms.txt and /favicon.ico.
const ROBOTS = 'User-agent: *\nDisallow: /\n';

export function create({ route, rootRoute }: ApiContext) {
  const robots = () => download(ROBOTS, { contentType: PLAIN });
  const summary = 'robots.txt of the components host';
  route('get', '/robots.txt', { summary, scope: 'public', produces: 'text/plain' }, robots);
  rootRoute('/robots.txt', { summary, produces: 'text/plain' }, robots);
}
