const TAG = 'https://www.googletagmanager.com/gtag/js?id=G-LKZRLM88BQ';

// The start code is its own file: the content policy of the kit takes no inline script added by the browser.
export function GoogleAnalytics() {
  if (process.env.NODE_ENV !== 'production') return null;
  return (
    <>
      <script async src="/ga.js" />
      <script async src={TAG} />
    </>
  );
}
