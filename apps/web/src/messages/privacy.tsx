const CONTACT_URL = "https://github.com/Burcuxx/ats-checker/issues";
const GITHUB_PRIVACY_URL =
  "https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement";
const MALTA_DATA_PROTECTION_URL = "https://idpc.org.mt";

export const privacyPolicy = {
  meta: {
    title: "Privacy Policy | ATS Checker",
    description:
      "How ATS Checker handles your data: your CV is read only in your browser and never uploaded. No account and no cookies.",
  },
  title: "Privacy policy",
  updated: "Last updated: December 26, 2026",
  summaryTitle: "In short",
  summary: [
    <>
      Your CV and the job ad are read <strong>only in your browser</strong>. They are never uploaded, and nobody else
      sees them.
    </>,
    <>There is no account to create, and the site sets no cookies.</>,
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
      title: "Your CV and the job ad",
      body: (
        <>
          <p>
            When you upload a CV (PDF, DOCX or TXT), paste text or add a job ad, everything is read and checked on your
            own device, inside your browser. The file and its contents are <strong>not sent to any server</strong>, we
            don&apos;t keep a copy, and they are not shared with anyone.
          </p>
          <p>
            If you save the report as a PDF, your browser creates that file too. It is kept only where you save it.
          </p>
        </>
      ),
    },
    {
      title: "Information stored in your browser",
      body: (
        <p>
          If you pick a theme (system, light or dark), your browser remembers it in its local storage. It stays on your device
          and is never sent to us. You can delete it by clearing your browser&apos;s site data.
        </p>
      ),
    },
    {
      title: "Cookies and analytics",
      body: (
        <p>
          The site sets no cookies and uses no analytics or advertising services. An earlier version used Google
          Analytics for visitors who accepted it. If you did, its cookies may still be in your browser; you can delete
          them by clearing your browser&apos;s site data.
        </p>
      ),
    },
    {
      title: "Hosting and access logs",
      body: (
        <p>
          The site is hosted on GitHub Pages (GitHub, Inc.). Like any web server, GitHub receives your IP address and
          browser information to deliver the page and protect against abuse. This is necessary to show you the website (legitimate interest, Article 6(1)(f) GDPR). See the{" "}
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
            and receive a copy of it. We don&apos;t receive your CV and there are no accounts, so we normally hold no
            data about you.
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
