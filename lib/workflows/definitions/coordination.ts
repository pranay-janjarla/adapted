import { WorkflowDefinition } from "../types";

export const coordinationWorkflow: WorkflowDefinition = {
  id: "coordination",
  name: "Cross-functional Coordination",
  description: "Automate status updates and dependency tracking",
  longDescription:
    "Stop chasing status updates manually. Set up automated check-in summaries, dependency alerts, and cross-team syncs. AI monitors your project tools and proactively surfaces blockers, late dependencies, and upcoming handoffs — before they become problems.",
  icon: "🔗",
  color: "bg-orange-500",
  estimatedTime: "4-6 min to set up",
  savesTime: "3-5 hrs/week",
  requiredIntegrations: [],
  optionalIntegrations: ["jira", "asana", "monday", "gmail", "notion"],
  outputDescription:
    "A weekly coordination digest with blockers, dependencies, and recommended actions",
  tags: ["Coordination", "Status", "Dependencies"],
  setupSteps: [
    {
      id: "project_name",
      title: "Project",
      formField: {
        type: "textarea",
        question: "Which project or initiative are you coordinating?",
        field: "project_name",
        placeholder:
          "e.g. Q2 enterprise onboarding redesign — involves design, frontend, backend, and customer success...",
      },
    },
    {
      id: "teams_involved",
      title: "Teams",
      formField: {
        type: "multi-select",
        question: "Which teams are involved in this project?",
        field: "teams_involved",
        options: [
          "Engineering (frontend)",
          "Engineering (backend)",
          "Design / UX",
          "QA / Testing",
          "Data / Analytics",
          "Marketing",
          "Sales / GTM",
          "Customer Success",
          "Legal / Compliance",
        ],
      },
    },
    {
      id: "pm_tools",
      title: "Project Tools",
      formField: {
        type: "multi-select",
        question: "Which tools does your team use to track work?",
        field: "pm_tools",
        options: [
          "Jira",
          "Linear",
          "Asana",
          "Monday.com",
          "Notion",
          "GitHub Issues",
          "Spreadsheets",
        ],
      },
    },
    {
      id: "pain_point",
      title: "Main Pain Point",
      formField: {
        type: "choice",
        question: "What coordination problem do you most want solved?",
        field: "pain_point",
        options: [
          "Status is always out of date — I spend time chasing updates",
          "Dependencies slip silently until it's too late",
          "Cross-team handoffs get dropped or delayed",
          "Stakeholders always ask me for updates I have to compile manually",
        ],
      },
    },
    {
      id: "digest_frequency",
      title: "Frequency",
      formField: {
        type: "choice",
        question: "How often should the coordination digest run?",
        field: "digest_frequency",
        options: ["Daily standup summary", "Every 2-3 days", "Weekly", "On-demand only"],
      },
    },
  ],
};
