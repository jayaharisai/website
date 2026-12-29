export const offlineFlag = {
  url: "https://jayaharisai.github.io/offlineflag/",
  source: "https://github.com/jayaharisai/offlineflag",
  title: "OfflineFlag",
  text: "Feature flags to ship with control and release without fear.",
  sections: [
    {
      heading: "What it is",
      text: "An open-source feature flag platform. Switch features on or off, roll them out to a percentage of users, target specific people, and see who changed what.",
    },
    {
      heading: "What it does",
      text: "Flags can be true or false, text, numbers or JSON. Each environment has its own state, you review a change before saving it, and you can roll back instantly. Every change is kept in an audit log.",
    },
    {
      heading: "How it works",
      text: "Create an access key, then call one HTTP endpoint from any language. The server can also decide the value for a single user. You run your own copy with Docker.",
    },
    {
      heading: "Built with",
      text: "Next.js, React, TypeScript, PostgreSQL, Redis and Storybook.",
    },
  ],
  design: {
    colors: [
      { name: "Ink", value: "#0c0c0c" },
      { name: "Surface", value: "#222222" },
      { name: "Lime", value: "#d4ff2e" },
      { name: "White", value: "#ffffff" },
    ],
    font: { name: "DM Sans", family: "var(--font-project)", sample: "Release without fear." },
    notes: [
      "A dark canvas with a faint grid, so the product screens stand out.",
      "One bright lime for the main action.",
      "Large, short headlines, then small cards that show the product working.",
    ],
  },
};
