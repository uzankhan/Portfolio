import { createFileRoute } from "@tanstack/react-router";

import { PortfolioApp } from "@/components/portfolio/PortfolioApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Uzan Khan — Cloud Data, AI & Security" },
      {
        name: "description",
        content:
          "Uzan Khan works across cloud data engineering, AI engineering, and cybersecurity, with a security-first approach to practical software.",
      },
      { property: "og:title", content: "Uzan Khan — Cloud Data, AI & Security" },
      {
        property: "og:description",
        content: "Engineering intelligent systems. Building secure digital experiences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PortfolioApp,
});
