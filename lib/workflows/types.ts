export type FormFieldType =
  | "choice"
  | "multi-select"
  | "dropdown"
  | "textarea"
  | "integration-picker"
  | "date-range";

export interface FormField {
  type: FormFieldType;
  question: string;
  field: string;
  options?: string[];
  placeholder?: string;
  required?: boolean;
  hint?: string;
}

export interface SetupStep {
  id: string;
  title: string;
  formField: FormField;
  systemContext?: string; // extra context for Claude about this step
}

export type IntegrationProvider =
  | "gmail"
  | "google_sheets"
  | "notion"
  | "jira"
  | "monday"
  | "asana"
  | "tavily";

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  icon: string; // emoji
  color: string; // tailwind bg class
  estimatedTime: string; // e.g. "5-10 min"
  savesTime: string; // e.g. "4-6 hrs/week"
  requiredIntegrations: IntegrationProvider[];
  optionalIntegrations: IntegrationProvider[];
  setupSteps: SetupStep[];
  outputDescription: string;
  tags: string[];
}

export interface AutomationConfig {
  [key: string]: string | string[] | boolean | null;
}

export interface WorkflowStepResult {
  name: string;
  thinking: string;
  status: "pending" | "running" | "completed" | "failed";
  output?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface WorkflowResult {
  steps: WorkflowStepResult[];
  finalOutput: {
    type: "markdown" | "list" | "table" | "report";
    title: string;
    content: string;
    artifacts?: Array<{
      type: string;
      title: string;
      content: string;
    }>;
  };
}
