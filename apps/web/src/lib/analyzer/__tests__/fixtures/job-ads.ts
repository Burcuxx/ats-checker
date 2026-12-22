/** Job ads that together cover every requirement and keyword path. */
export const JOB_ADS = {
  none: "",
  englishTech: `Senior Frontend Developer
We are looking for a developer with at least 5 years of experience in React, TypeScript and Next.js.
You have a Bachelor's or Master's degree in Computer Science.
You will build design systems in Storybook and work with REST APIs, GraphQL and CI/CD.
Fluent English is required and German is a plus. Knowledge of Storyblok and SAP Commerce is nice to have.
A driving licence is required for client visits.`,
  turkishTech: `Yazılım Geliştirici arıyoruz.
En az 3 yıl deneyimli, üniversitelerin Bilgisayar Mühendisliği bölümünden mezun.
JavaScript, Node.js, PostgreSQL ve Docker konusunda bilgili, iyi derecede İngilizce bilen.
Tercihen Yüksek Lisans mezunu ve B sınıfı ehliyet sahibi olan adaylar ile çalışmak için bir ekip kuruyoruz.`,
  german: `Wir suchen einen Entwickler für unser Team in Berlin.
Du arbeitest mit React und TypeScript und bist für die Entwicklung der Anwendung zuständig.
Wir bieten ein gutes Team und eine moderne Arbeitsumgebung mit den besten Werkzeugen.
Sehr gute Deutsch Kenntnisse und ein Bachelor sind für die Stelle nicht optional.`,
  englishWithDutch: `We are looking for a marketing specialist with experience in SEO and Google Analytics for our team.
You will be responsible for the content of the website and you work with the design team.
Wij zijn een bureau in Amsterdam en we werken met de beste klanten van het land.
Je bent op zoek naar een baan bij een bedrijf met een goed team en je wil niet te ver van de stad wonen.`,
  nonTechnical: `Store Supervisor
Our stores need a supervisor who enjoys retail. The supervisor opens the store and trains cashiers.
Retail background needed: visual merchandising, inventory and cashiers scheduling. Inventory counts happen weekly.
Merchandising ideas are welcome. You report to Marta at Nordstrand. Please polish your application. Associate's degree preferred, minimum 2 years.`,
  polishLanguage: `Customer Support Agent. You speak Polish and French. MBA or PhD is not needed.
Zendesk and HubSpot experience is useful for the role, and you answer the phone for our customers.`,
} as const;

export type JobAdId = keyof typeof JOB_ADS;
