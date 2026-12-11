export const ProjectStatus = {
  Active: 0,
  OnHold: 1,
  Completed: 2,
  Archived: 3,
} as const;

export type ProjectStatus =
  (typeof ProjectStatus)[keyof typeof ProjectStatus];

export const projectStatusLabels: Record<ProjectStatus, string> = {
  0: "Aktív",
  1: "Szüneteltetve",
  2: "Befejezve",
  3: "Archiválva",
};

export interface CreateCarProjectRequest {
  name: string;
  brand: string;
  model: string;
  year: number;
  engine: string | null;
  description: string | null;
  imageUrl: string | null;
  currentHorsepower: number | null;
  targetHorsepower: number | null;
  budget: number;
  deadline: string | null;
}

export interface UpdateCarProjectRequest
  extends CreateCarProjectRequest {
  status: ProjectStatus;
}

export interface CarProjectResponse
  extends UpdateCarProjectRequest {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface CarProjectSummaryResponse {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  engine: string | null;
  imageUrl: string | null;
  status: ProjectStatus;
  totalTasks: number;
  completedTasks: number;
  progressPercentage: number;
  budget: number;
  totalSpent: number;
  deadline: string | null;
}

export interface CarProjectDashboardResponse {
  project: CarProjectResponse;

  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  inReviewTasks: number;
  completedTasks: number;
  overdueTasks: number;
  progressPercentage: number;

  totalParts: number;
  neededParts: number;
  orderedParts: number;
  receivedParts: number;
  installedParts: number;

  totalSpent: number;
  remainingBudget: number;
  budgetUsagePercentage: number;

  totalMilestones: number;
  completedMilestones: number;
  totalBuildLogs: number;
}