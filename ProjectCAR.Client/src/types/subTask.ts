export interface CreateSubTaskRequest {
  title: string;
}

export interface UpdateSubTaskRequest {
  title: string;
  isCompleted: boolean;
}

export interface SubTaskResponse {
  id: string;
  projectTaskId: string;
  title: string;
  isCompleted: boolean;
  sortOrder: number;
}

export interface UpdateSubTaskCompletionRequest {
  isCompleted: boolean;
}

export interface ReorderSubTasksRequest {
  subTaskIds: string[];
}