import { WorkflowDefinition } from "../types";

export const competitiveWorkflow: WorkflowDefinition = {
  id: "competitive",
  name: "Competitive Intelligence",
  description: "Automated competitor monitoring and market research synthesis",
  longDescription:
    "Stop redoing the same research every quarter. AI monitors competitor product pages, changelogs, pricing, and job postings — then synthesizes it into a weekly competitive briefing. Never miss a competitor move again.",
  icon: "🔭",
  color: "bg-red-500",
  estimatedTime: "3-4 min to set up",
  savesTime: "2-4 hrs/week",
  requiredIntegrations: ["tavily"],
  optionalIntegrations: ["notion", "google_sheets", "gmail"],
  outputDescription:
    "A weekly competitive briefing with new moves, pricing changes, and strategic implications",
  tags: ["Competitive", "Research", "Market"],
  setupSteps: [
    {
      id: "your_product",
      title: "Your Product",
      formField: {
        type: "textarea",
        question: "Describe your product and the market category in 1-2 sentences.",
        field: "your_product",
        placeholder:
          "e.g. We're a B2B project management tool for engineering teams, competing in the work OS space...",
      },
    },
    {
      id: "competitors",
      title: "Competitors",
      formField: {
        type: "textarea",
        question:
          "List your top 3-5 competitors (product names or URLs, one per line).",
        field: "competitors",
        placeholder: "e.g.\nLinear\nAsana\nJira\nMonday.com",
      },
    },
    {
      id: "monitor_areas",
      title: "Monitor Areas",
      formField: {
        type: "multi-select",
        question: "What should I monitor for each competitor?",
        field: "monitor_areas",
        options: [
          "Product updates & changelogs",
          "Pricing page changes",
          "New feature announcements (blog / press releases)",
          "Job postings (signals of investment areas)",
          "G2 / Capterra review themes",
          "LinkedIn / social activity",
          "App store reviews",
        ],
      },
    },
    {
      id: "strategic_focus",
      title: "Strategic Focus",
      formField: {
        type: "choice",
        question: "What's your primary competitive concern right now?",
        field: "strategic_focus",
        options: [
          "They're moving into our core market — I need to track feature gaps",
          "Pricing pressure — I need to track their packaging changes",
          "We're evaluating entering a new market — need to understand incumbents",
          "General awareness — I just want to stay informed",
        ],
      },
    },
    {
      id: "output_format",
      title: "Output Format",
      formField: {
        type: "choice",
        question: "How should the competitive briefing be delivered?",
        field: "output_format",
        options: [
          "Structured report in Notion",
          "Email digest (via Gmail)",
          "Google Sheet (tracker format)",
          "Show me the output here",
        ],
      },
    },
  ],
};
