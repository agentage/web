# Run docs locally

Build, check and test:

```bash
npm ci
npm run verify
npx agentage extension check
```

The api part answers with no token:

| Route                         | Answer                                             |
| ----------------------------- | -------------------------------------------------- |
| `GET /api/docs/llms.txt`      | the llms.txt index of the docs (text/plain)        |
| `GET /api/docs/llms-full.txt` | every page in one document (text/plain)            |
| `GET /api/docs/docs.md`       | the compact docs summary (text/markdown)           |
| `GET /api/docs/md/{slug}`     | one page as markdown; the overview has none        |
| `GET /api/docs/robots.txt`    | the robots.txt of the docs host (text/plain)       |
| `GET /api/docs/sitemap.xml`   | the sitemap of the 13 docs pages (application/xml) |

The app part serves the pages in the shell at `/docs` (the overview) and `/docs/<slug>`.
