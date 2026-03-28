import { WorkflowDefinition } from "../types";

export const stakeholderWorkflow: WorkflowDefinition = {
  id: "stakeholder",
  name: "Stakeholder Roadmap",
  description: "Auto-generate tailored roadmap versions for every audience",
  longDescription:
    "Upload your master roadmap once. AI generates audience-specific versions — engineers get technical detail, execs get outcome-driven summaries, sales get dates and customer commitments. When the roadmap changes, all versions update automatically.",
  icon: "🗺️",
  color: "bg-blue-500",
  estimatedTime: "4-6 min to set up",
  savesTime: "4-6 hrs/week",
  requiredIntegrations: [],
  optionalIntegrations: ["notion", "google_sheets", "gmail"],
  outputDescription:
    "3 tailored roadmap documents — one per audience — ready to share",
  tags: ["Roadmap", "Stakeholders", "Communication"],
  setupSteps: [
    {
      id: "roadmap_source",
      title: "Roadmap Source",
      formField: {
        type: "choice",
        question: "Where does your current roadmap live?",
        field: "roadmap_source",
        options: [
          "I'll paste it here",
          "Google Sheets / Docs",
          "Notion",
          "Jira / Linear",
        ],
      },
    },
    {
      id: "roadmap_horizon",
      title: "Time Horizon",
      formField: {
        type: "choice",
        question: "What time horizon does your roadmap cover?",
        field: "roadmap_horizon",
        options: ["Next sprint / 2 weeks", "Next quarter", "6 months", "Annual"],
      },
    },
    {
      id: "audiences",
      title: "Target Audiences",
      formField: {
        type: "multi-select",
        question: "Who needs a tailored version of this roadmap?",
        field: "audiences",
        options: [
          "Engineering team (technical detail + acceptance criteria)",
          "Executive leadership (outcomes + business impact)",
          "Sales team (dates + customer-facing commitments)",
          "Customer Success (feature availability + enablement needs)",
          "Design team (dependencies + handoff timeline)",
          "Marketing (launch dates + messaging hooks)",
        ],
      },
    },
    {
      id: "company_context",
      title: "Company Context",
      formField: {
        type: "textarea",
        question:
          "What's the strategic context for this roadmap? (1-2 sentences — helps AI frame the narrative correctly)",
        field: "company_context",
        placeholder:
          "e.g. We're focused on enterprise expansion this half. The biggest priority is reducing time-to-value for new accounts...",
      },
    },
    {
      id: "output_format",
      title: "Output Format",
      formField: {
        type: "choice",
        question: "How should the tailored versions be delivered?",
        field: "output_format",
        options: [
          "Notion pages (one per audience)",
          "Google Docs (one per audience)",
          "Structured markdown I can copy",
          "Email-ready summaries",
        ],
      },
    },
  ],
};
