import { WorkflowDefinition } from "../types";

export const userResearchWorkflow: WorkflowDefinition = {
  id: "user-research",
  name: "User Research Synthesis",
  description: "Turn raw feedback into actionable insights automatically",
  longDescription:
    "Collect feedback from interviews, support tickets, NPS surveys, and usage data. AI synthesizes everything into themes, patterns, and prioritized insights — no more manual tagging in Notion.",
  icon: "🔬",
  color: "bg-violet-500",
  estimatedTime: "3-5 min to set up",
  savesTime: "6-8 hrs/week",
  requiredIntegrations: [],
  optionalIntegrations: ["notion", "google_sheets", "gmail", "tavily"],
  outputDescription:
    "A structured insights report with themes, frequency counts, and recommended actions",
  tags: ["Research", "Insights", "Synthesis"],
  setupSteps: [
    {
      id: "research_goal",
      title: "Research Focus",
      formField: {
        type: "choice",
        question: "What's the primary goal of this research synthesis?",
        field: "research_goal",
        options: [
          "Understand pain points for an upcoming feature",
          "Validate a product hypothesis",
          "Discover unmet needs / new opportunities",
          "Post-launch review of a shipped feature",
        ],
      },
    },
    {
      id: "product_area",
      title: "Product Area",
      formField: {
        type: "textarea",
        question:
          "Which product area or feature are you researching? Give me 1-2 sentences.",
        field: "product_area",
        placeholder: "e.g. Our onboarding flow for enterprise customers...",
        hint: "The more specific, the sharper the synthesis",
      },
    },
    {
      id: "feedback_sources",
      title: "Feedback Sources",
      formField: {
        type: "multi-select",
        question: "Where does your raw feedback live?",
        field: "feedback_sources",
        options: [
          "User interview transcripts (I'll paste them)",
          "Zendesk support tickets",
          "Gong / sales call notes",
          "NPS / CSAT survey responses",
          "App store reviews",
          "Notion / Google Docs (research notes)",
          "Slack threads",
          "Amplitude / Mixpanel events",
        ],
      },
    },
    {
      id: "feedback_volume",
      title: "Volume",
      formField: {
        type: "choice",
        question: "How much feedback do you have to work with?",
        field: "feedback_volume",
        options: [
          "Small (5-15 interviews / pieces of feedback)",
          "Medium (15-50 pieces)",
          "Large (50-200 pieces)",
          "Very large (200+ — I'll sample)",
        ],
      },
    },
    {
      id: "output_format",
      title: "Output Format",
      formField: {
        type: "choice",
        question: "How do you want the synthesized insights delivered?",
        field: "output_format",
        options: [
          "Themes report with quotes and frequency",
          "Prioritized list of problems (Jobs-to-be-Done style)",
          "Executive summary (1-page)",
          "Notion doc I can share with my team",
        ],
      },
    },
    {
      id: "audience",
      title: "Audience",
      formField: {
        type: "choice",
        question: "Who is the primary audience for these insights?",
        field: "audience",
        options: [
          "Just me (private synthesis)",
          "My product team",
          "Engineering + Design",
          "Executive stakeholders",
        ],
      },
    },
  ],
};
