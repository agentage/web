const GA_MEASUREMENT_ID = 'G-17SR60QPS0';

// Plain tags, not next/script: code that a script adds in the browser is refused by the kit's policy.
export function GoogleAnalytics() {
  if (process.env.NODE_ENV !== 'production') return null;

  return (
    <>
      <script async src="/ga.js" />
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
    </>
  );
}
