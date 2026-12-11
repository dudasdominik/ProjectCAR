import apiClient from "./apiClient";

import type {
  CreateTaskCategoryRequest,
  UpdateTaskCategoryRequest,
  TaskCategoryResponse,
} from "../types/taskCategory";

function getBaseUrl(projectId: string) {
  return `/projects/${projectId}/categories`;
}

export const taskCategoryApi = {
  async getAll(
    projectId: string
  ): Promise<TaskCategoryResponse[]> {
    const response =
      await apiClient.get<TaskCategoryResponse[]>(
        getBaseUrl(projectId)
      );

    return response.data;
  },

  async getById(
    projectId: string,
    categoryId: string
  ): Promise<TaskCategoryResponse> {
    const response =
      await apiClient.get<TaskCategoryResponse>(
        `${getBaseUrl(projectId)}/${categoryId}`
      );

    return response.data;
  },

  async create(
    projectId: string,
    request: CreateTaskCategoryRequest
  ): Promise<TaskCategoryResponse> {
    const response =
      await apiClient.post<TaskCategoryResponse>(
        getBaseUrl(projectId),
        request
      );

    return response.data;
  },

  async update(
    projectId: string,
    categoryId: string,
    request: UpdateTaskCategoryRequest
  ): Promise<TaskCategoryResponse> {
    const response =
      await apiClient.put<TaskCategoryResponse>(
        `${getBaseUrl(projectId)}/${categoryId}`,
        request
      );

    return response.data;
  },

  async delete(
    projectId: string,
    categoryId: string
  ): Promise<void> {
    await apiClient.delete(
      `${getBaseUrl(projectId)}/${categoryId}`
    );
  },
};