import { WorkflowDefinition } from "../types";

export const metricsWorkflow: WorkflowDefinition = {
  id: "metrics",
  name: "Metrics & Post-launch Analysis",
  description: "Automated post-launch reports without writing SQL",
  longDescription:
    "After shipping a feature, AI pulls the data story together for you. Describe what you shipped and what success looks like — AI generates the analysis framework, tracks leading indicators, and writes the leadership report. No more waiting on data analysts or writing SQL.",
  icon: "📊",
  color: "bg-teal-500",
  estimatedTime: "4-5 min to set up",
  savesTime: "3-4 hrs per launch",
  requiredIntegrations: [],
  optionalIntegrations: ["google_sheets", "notion", "gmail"],
  outputDescription:
    "A post-launch report with impact analysis, leading indicators, and recommendations",
  tags: ["Metrics", "Analytics", "Post-launch"],
  setupSteps: [
    {
      id: "feature_launched",
      title: "Feature",
      formField: {
        type: "textarea",
        question: "What feature or change did you ship?",
        field: "feature_launched",
        placeholder:
          "e.g. We shipped a redesigned onboarding checklist for new users, replacing the old modal flow...",
      },
    },
    {
      id: "success_metrics",
      title: "Success Metrics",
      formField: {
        type: "multi-select",
        question: "What metrics matter for this feature?",
        field: "success_metrics",
        options: [
          "Activation rate (users completing key action)",
          "Retention / day-7 / day-30",
          "Feature adoption (% of users using it)",
          "Session length or engagement depth",
          "Conversion rate",
          "Support ticket volume (did we reduce it?)",
          "NPS / CSAT impact",
          "Revenue / expansion revenue",
        ],
      },
    },
    {
      id: "data_sources",
      title: "Data Sources",
      formField: {
        type: "multi-select",
        question: "Where does your product data live?",
        field: "data_sources",
        options: [
          "Amplitude",
          "Mixpanel",
          "Google Analytics 4",
          "Segment",
          "Looker / Tableau",
          "Mode / Metabase",
          "I have a CSV / spreadsheet I'll upload",
          "I'll paste summary stats",
        ],
      },
    },
    {
      id: "launch_date",
      title: "Launch Date",
      formField: {
        type: "choice",
        question: "When did this feature launch?",
        field: "launch_date",
        options: [
          "Within the last week",
          "1-2 weeks ago",
          "2-4 weeks ago",
          "More than a month ago",
        ],
      },
    },
    {
      id: "report_audience",
      title: "Audience",
      formField: {
        type: "choice",
        question: "Who is this report for?",
        field: "report_audience",
        options: [
          "My team (detailed technical analysis)",
          "Leadership (executive summary)",
          "Company all-hands (celebrate impact)",
          "Just for me (I'm deciding what to do next)",
        ],
      },
    },
  ],
};
