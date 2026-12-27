import { WITH_SERVER } from "@/lib/features";

const CONTACT_URL = "https://github.com/Burcuxx/ats-checker/issues";
const GITHUB_PRIVACY_URL =
  "https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement";
const ANTHROPIC_PRIVACY_URL = "https://privacy.claude.com";
const GOOGLE_PRIVACY_URL = "https://policies.google.com/privacy";
const MALTA_DATA_PROTECTION_URL = "https://idpc.org.mt";

const aiTools = {
  title: "AI suggestions and cover letters, only with your consent",
  body: (
    <>
      <p>
        If you ask for suggestions or a cover letter, we first ask for your consent. Your browser then removes email
        addresses, phone numbers and links from the text of your CV and sends the rest, the job ad and anything you write
        about why you want the job to our server. Your name, employers and education stay in the text. Leave out details
        you do not want to share, such as your health or religion.
      </p>
      <p>
        Our server passes the text to <strong>Anthropic</strong>, whose AI model Claude writes the answer. We do not
        store or log your text or the answer. Anthropic normally deletes both within 30 days and does not use them to
        train its models; it can keep them longer when the law requires it or when its safety systems report misuse. See
        the <a href={ANTHROPIC_PRIVACY_URL}>Anthropic privacy center</a>.
      </p>
      <p>
        So that nobody can use up the free AI tools, our server counts requests by IP address. It keeps the addresses in
        its memory only, and clears them with the first request of the next day. The legal basis is our legitimate
        interest in keeping the tools free (Article 6(1)(f) GDPR).
      </p>
      <p>
        <strong>Legal basis:</strong> your consent (Article 6(1)(a) GDPR), which counts until you close or reload the
        page. Anthropic may process the text in the United States.
      </p>
    </>
  ),
};

export const privacyPolicy = {
  meta: {
    title: "Privacy Policy | ATS Checker",
    description: `How ATS Checker handles your data: your file is read in your browser and never uploaded. No account, and analytics ${WITH_SERVER ? "and AI tools " : ""}only with your consent.`,
  },
  title: "Privacy policy",
  updated: "Last updated: December 27, 2026",
  summaryTitle: "In short",
  summary: [
    <>
      The scan reads your CV and the job ad <strong>only in your browser</strong>. Your file is never uploaded.
    </>,
    ...(WITH_SERVER
      ? [
          <>
            The AI tools send the <strong>text</strong> of your CV and the job ad to our AI provider, and only{" "}
            <strong>after you agree</strong>.
          </>,
        ]
      : []),
    <>There is no account to create.</>,
    <>
      Google Analytics counts visits <strong>only if you accept it</strong>. You can change your choice any time with
      &quot;Cookie settings&quot; at the bottom of every page.
    </>,
  ],
  sections: [
    {
      title: "Who is responsible",
      body: (
        <p>
          This website is run by Burcu Ozcan, based in Malta, who is responsible for your personal data (the
          &quot;controller&quot; under the GDPR). For any privacy question or request,{" "}
          <a href={CONTACT_URL}>write to us on GitHub</a>. Messages there are public, so please leave out personal
          details.
        </p>
      ),
    },
    {
      title: "Scanning your CV",
      body: (
        <>
          <p>
            When you upload a CV (PDF, DOCX or TXT), paste text or add a job ad, everything is read and checked on your
            own device, inside your browser. The scan does <strong>not send the file or its contents to any server</strong>,
            and we don&apos;t keep a copy.
          </p>
          <p>
            If you save the report as a PDF, your browser creates that file too. It is kept only where you save it.
          </p>
        </>
      ),
    },
    ...(WITH_SERVER ? [aiTools] : []),
    {
      title: "Information stored in your browser",
      body: (
        <p>
          Your browser remembers the theme you pick (system, light or dark) and your choice about cookies in its local
          storage. They stay on your device and are never sent to us. You can delete them by clearing your
          browser&apos;s site data.
        </p>
      ),
    },
    {
      title: "Google Analytics, only with your consent",
      body: (
        <>
          <p>
            If you click &quot;Accept&quot;, the site loads Google Analytics 4, a service of Google Ireland Limited. If
            you reject it or do not answer, nothing is loaded from Google and no cookies are set.
          </p>
          <p>
            <strong>What is collected:</strong> the pages you open, simple actions such as scrolling, clicking a link to
            another site or starting to fill in the form (never what you enter), your approximate location (derived from your IP
            address, which Google Analytics does not store), your device and browser type, and the website you came from.
            When you scan a CV, we also count the file type, whether you added a job ad and the score range, such as
            80 to 89. Nothing from your CV or the job ad is sent.
          </p>
          <p>
            <strong>Cookies:</strong> _ga tells visitors apart and _ga_9NHKMPF2E1 keeps the state of a visit. Both last
            up to 2 years. Google Analytics deletes the data about single visits after 2 months.
          </p>
          <p>
            <strong>Legal basis:</strong> your consent (Article 6(1)(a) GDPR). You can withdraw it any time with
            &quot;Cookie settings&quot;, which also deletes these cookies.
          </p>
          <p>
            <strong>Outside the EU:</strong> Google may process the data in the United States, where Google LLC is
            certified under the EU-U.S. Data Privacy Framework. See the{" "}
            <a href={GOOGLE_PRIVACY_URL}>Google Privacy Policy</a>.
          </p>
        </>
      ),
    },
    {
      title: "Hosting and access logs",
      body: (
        <p>
          The site is hosted on GitHub Pages (GitHub, Inc.). Like any web server, GitHub receives your IP address and
          browser information to deliver the page and protect against abuse. This is necessary to show you the website (legitimate interest, Article 6(1)(f) GDPR). See
          the{" "}
          <a href={GITHUB_PRIVACY_URL}>GitHub Privacy Statement</a>.
        </p>
      ),
    },
    {
      title: "Your rights",
      body: (
        <>
          <p>
            Under the GDPR you can ask to access, correct or delete your personal data, restrict or object to its use,
            and receive a copy of it. You can also withdraw your consent. We don&apos;t store your CV and there are no
            accounts, so at most we hold the Google Analytics data described above.
          </p>
          <p>
            You can also complain to a data protection authority. In Malta this is the{" "}
            <a href={MALTA_DATA_PROTECTION_URL}>Information and Data Protection Commissioner (IDPC)</a>.
          </p>
        </>
      ),
    },
    {
      title: "Children",
      body: <p>This site is not intended for children under 16, and we do not knowingly collect their data.</p>,
    },
    {
      title: "Changes to this policy",
      body: <p>If the way the site handles data changes, we will update this page and the date at the top.</p>,
    },
  ],
  openChecker: "Open the CV checker",
};
