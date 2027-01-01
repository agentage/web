import type { Metadata } from 'next';
import { LegalShell } from '../legal-shell';
import { CONTACT_EMAIL } from '../../lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Agentage Memory collects, stores, and protects your data. EU-resident, files-first, yours to export anytime.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" updated="1 January 2027">
      <p>
        Agentage Memory is the shared memory layer for your AI tools. This policy explains what we
        collect, why, where it lives, and the control you keep over it. Our guiding principle is
        simple: <strong>your memory is owned by you</strong>, stored in your own per-tenant store
        and mirrored as plain files you can export at any time.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Waitlist</strong> - your email address and, optionally, which AI tools you use.
          When you sign up we may also record basic technical and source information - your IP
          address, browser and device (user-agent), the page that referred you, and any campaign
          tags (UTM) - to gauge demand and prevent abuse, not to profile you.
        </li>
        <li>
          <strong>Account</strong> - when accounts open, the identifier from your chosen sign-in
          (GitHub, Google, or Microsoft) and basic profile details that provider returns.
        </li>
        <li>
          <strong>Your memory content</strong> - the notes your AI tools read and write through the
          MCP endpoint. This is your data; we process it to provide sync and search, not to profile
          you.
        </li>
        <li>
          <strong>Operational logs</strong> - minimal request and error logs needed to run and
          secure the service.
        </li>
      </ul>

      <h2>How we use it</h2>
      <p>
        To operate the service: store and sync your memory, return search results, authenticate you,
        send service messages, and keep the system secure and reliable. We do not sell your data,
        and we do not use your memory content to train models.
      </p>

      <h2>Where your data lives</h2>
      <p>
        Your canonical store and our index run on{' '}
        <strong>EU-based cloud infrastructure (Germany)</strong>, EU-resident by architecture. A
        local markdown mirror lives on your own machines. You can export your full memory as plain
        files at any time.
      </p>

      <h2>Sub-processors</h2>
      <p>We rely on a small set of providers, each handling a specific function:</p>
      <ul>
        <li>
          <strong>EU cloud infrastructure (Germany)</strong> - compute and storage.
        </li>
        <li>
          <strong>Anthropic (US)</strong> - LLM tool-calling pass-through; not used to train models.
        </li>
        <li>
          <strong>Resend (EU routing)</strong> - authentication and service email.
        </li>
        <li>
          <strong>Stripe (Ireland)</strong> - payment processing for paid plans.
        </li>
        <li>
          <strong>Google (US)</strong> - Google Analytics, to measure marketing-site usage.
        </li>
      </ul>

      <h2>Connectors</h2>
      <p>
        A connector is an MCP server of another company that you add with your own key. The first
        two are Firecrawl and Context7. A connector works only after an admin turns it on and you
        add it.
      </p>
      <p>
        When your AI client calls a tool of a connector, we send the arguments of that call to the
        service that you chose, with your key. The call is under the terms and the privacy policy of
        that service, and the service can process it outside the EU. Your AI client writes the
        arguments, so they can hold text from your memory or your chat. We do not send your memory
        or other data to the service by itself. When you test a key, we make one real call with a
        fixed sample query.
      </p>
      <ul>
        <li>
          <strong>Firecrawl</strong> - web search and web pages. Each call also sends the goal of the
          task in one sentence. Firecrawl says that it uses it to improve its results.{' '}
          <a
            href="https://www.firecrawl.dev/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Firecrawl privacy policy
          </a>
          .
        </li>
        <li>
          <strong>Context7</strong> - documentation of software libraries, a service of Upstash.{' '}
          <a
            href="https://upstash.com/trust/privacy.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            Upstash privacy policy
          </a>{' '}
          and the{' '}
          <a
            href="https://upstash.com/trust/context7addendum.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            Context7 addendum
          </a>
          .
        </li>
      </ul>
      <p>
        We store your key encrypted and never show it again. We delete it when you remove the
        connector. When your account is deleted, we remove it from our store with your other data.
        Backups can hold the encrypted key until they age out. We keep a record of each tool
        call: who made it, which tool, how it ended, when, how long it took and how large it was.
        This record does not hold your key, the arguments or the answer.
      </p>

      <h2>Custom servers</h2>
      <p>
        A custom server is an MCP server that you add by its address. It works only on a host where
        an admin turned it on. We did not review it. Its tools and texts can change at any time. Add
        only servers that you trust.
      </p>
      <p>
        We store the name and the address of the server, your key in encrypted form, the names of its
        tools, the result of the last test, your on/off switch, whether an admin added it, and the
        times when you saved and tested it. We also keep the time of the first and the last call of
        each token.
      </p>
      <p>
        When your AI client calls the server, we pass the request on to the address that you gave,
        with your key, and pass the answer back. We do not store the requests or the answers. Your AI
        client writes the requests, so they can hold text from your memory or your chat. The operator
        of the server gets them and handles them under its own terms, possibly outside the EU. We do
        not send your agentage token to the server. When you save or test a server, we connect to it,
        with your key if it has one, and read the list of its tools.
      </p>
      <p>
        For each call we log your user id, the token id, the id of the server, the host name of its
        address, the method, the result, the time, the duration and the size of the data. This log
        does not hold your key, a tool argument, an answer or the full address.
      </p>
      <p>
        To delete a custom server, remove it in the MCPs app. We then delete its name, address, key
        and tool names. Your token choices and your on/off switch can keep its random id. Lines in
        the log are not deleted with the server: our log store deletes them after 30 days. Backups
        can hold the deleted data, with the key encrypted, until they age out.
      </p>
      <p>
        When your account is deleted, we remove your custom servers, their saved keys, your switches
        and your token choices from our store, usually within one day. The same rules for the log
        and the backups apply.
      </p>

      <h2>Google API Services</h2>
      <p>
        Agentage Memory&apos;s use and transfer of information received from Google APIs adheres to
        the{' '}
        <a
          href="https://developers.google.com/terms/api-services-user-data-policy"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google API Services User Data Policy
        </a>
        , including the Limited Use requirements. We use Google sign-in only to authenticate you; we
        do not transfer or use Google user data for advertising, and we do not use it to train
        models.
      </p>

      <h2>Your rights</h2>
      <p>
        Under the GDPR you can access, correct, export, or delete your personal data, and object to
        or restrict certain processing. Because your memory mirrors to files you hold, export and
        deletion are built in. To exercise any right, contact us below.
      </p>

      <h2>Retention</h2>
      <p>
        We keep your data while your account is active. Delete a memory or your account and the
        corresponding data is removed from our store; you keep your local files.
      </p>

      <h2>Cookies &amp; analytics</h2>
      <p>
        The marketing site uses essential cookies plus Google Analytics to understand aggregate
        usage (pages viewed, sign-up conversions). We do not run advertising trackers and do not
        sell this data. The app itself sets only the cookies needed to keep you signed in.
      </p>

      <h2>Contact</h2>
      <p>
        Questions or requests: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalShell>
  );
}
