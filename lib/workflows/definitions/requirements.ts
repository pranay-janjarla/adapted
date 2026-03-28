import { WorkflowDefinition } from "../types";

export const requirementsWorkflow: WorkflowDefinition = {
  id: "requirements",
  name: "Requirements & PRD Writer",
  description: "AI writes and maintains your PRDs so specs never go stale",
  longDescription:
    "Describe a feature and your context. AI writes a complete PRD with user stories, acceptance criteria, edge cases, and open questions. When decisions change mid-sprint, update the config and the spec auto-updates. One source of truth for design, engineering, and QA.",
  icon: "📝",
  color: "bg-emerald-500",
  estimatedTime: "5-7 min to set up",
  savesTime: "3-5 hrs/week",
  requiredIntegrations: [],
  optionalIntegrations: ["notion", "jira", "google_sheets"],
  outputDescription:
    "A complete PRD with user stories, acceptance criteria, edge cases, and open questions",
  tags: ["PRD", "Requirements", "Specs"],
  setupSteps: [
    {
      id: "feature_name",
      title: "Feature",
      formField: {
        type: "textarea",
        question: "What feature or capability are you writing requirements for?",
        field: "feature_name",
        placeholder:
          "e.g. Bulk user import for enterprise admins — admins need to onboard 100s of seats at once via CSV...",
      },
    },
    {
      id: "user_segment",
      title: "User Segment",
      formField: {
        type: "choice",
        question: "Who is this feature primarily for?",
        field: "user_segment",
        options: [
          "End users (self-serve consumers)",
          "Enterprise admins / IT",
          "Internal teams",
          "Developers / API consumers",
        ],
      },
    },
    {
      id: "prd_depth",
      title: "Spec Depth",
      formField: {
        type: "choice",
        question: "How detailed should this PRD be?",
        field: "prd_depth",
        options: [
          "Lightweight — user stories + acceptance criteria only",
          "Standard — full PRD with edge cases and open questions",
          "Comprehensive — full PRD + technical notes + analytics plan",
          "One-pager — executive summary format",
        ],
      },
    },
    {
      id: "existing_context",
      title: "Existing Context",
      formField: {
        type: "multi-select",
        question: "What context can you provide to make the PRD more accurate?",
        field: "existing_context",
        options: [
          "User research / interview quotes",
          "Design mockups / Figma links",
          "Engineering constraints",
          "Related tickets or epics",
          "Competitor examples",
          "None yet — start from scratch",
        ],
      },
    },
    {
      id: "output_destination",
      title: "Save To",
      formField: {
        type: "choice",
        question: "Where should the PRD be saved?",
        field: "output_destination",
        options: [
          "Notion (new page)",
          "Google Docs (new doc)",
          "Jira (as an Epic description)",
          "Just show me the output here",
        ],
      },
    },
  ],
};
