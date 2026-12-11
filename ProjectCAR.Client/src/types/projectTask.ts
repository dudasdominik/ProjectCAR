export const TaskStatus = {
  Todo: 0,
  InProgress: 1,
  InReview: 2,
  Completed: 3,
} as const;

export type TaskStatus =
  (typeof TaskStatus)[keyof typeof TaskStatus];

export const TaskPriority = {
  Low: 0,
  Medium: 1,
  High: 2,
  Urgent: 3,
} as const;

export type TaskPriority =
  (typeof TaskPriority)[keyof typeof TaskPriority];

export const taskStatusLabels: Record<TaskStatus, string> = {
  0: "Teendő",
  1: "Folyamatban",
  2: "Ellenőrzés alatt",
  3: "Befejezve",
};

export const taskPriorityLabels: Record<TaskPriority, string> = {
  0: "Alacsony",
  1: "Közepes",
  2: "Magas",
  3: "Sürgős",
};

export const taskPriorityColors: Record<TaskPriority, string> = {
  0: "text-text-secondary bg-background",
  1: "text-info bg-info/10",
  2: "text-warning bg-warning/10",
  3: "text-danger bg-danger/10",
};

export const taskStatusColors: Record<TaskStatus, string> = {
  0: "#9CA3AF",
  1: "#FF1493",
  2: "#F59E0B",
  3: "#22C55E",
};

export interface CreateProjectTaskRequest {
  title: string;
  description: string | null;
  categoryId: string | null;
  milestoneId: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  isFavorite: boolean;
  deadline: string | null;
}

export type UpdateProjectTaskRequest =
  CreateProjectTaskRequest;

export interface ProjectTaskResponse {
  id: string;
  carProjectId: string;
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
  milestoneId: string | null;
  milestoneTitle: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  isFavorite: boolean;
  sortOrder: number;
  deadline: string | null;
  createdAt: string;
  completedAt: string | null;
  isOverdue: boolean;
  totalSubTasks: number;
  completedSubTasks: number;
  subTaskProgressPercentage: number;
  totalParts: number;
}

export interface ProjectTaskFilterRequest {
  search?: string;
  categoryId?: string;
  milestoneId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  isFavorite?: boolean;
  isOverdue?: boolean;
}

export interface MoveProjectTaskRequest {
  status: TaskStatus;
  targetIndex: number;
}

export interface MoveProjectTaskResponse {
  movedTaskId: string;
  updatedTasks: ProjectTaskResponse[];
}