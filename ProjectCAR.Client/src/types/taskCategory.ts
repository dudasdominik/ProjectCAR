export interface CreateTaskCategoryRequest {
  name: string;
  color: string;
}

export type UpdateTaskCategoryRequest =
  CreateTaskCategoryRequest;

export interface TaskCategoryResponse {
  id: string;
  carProjectId: string;
  name: string;
  color: string;
  taskCount: number;
}