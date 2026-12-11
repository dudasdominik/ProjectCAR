import apiClient from "./apiClient";

import type {
  CreateSubTaskRequest,
  UpdateSubTaskRequest,
  SubTaskResponse,
  UpdateSubTaskCompletionRequest,
  ReorderSubTasksRequest,
} from "../types/subTask";

function getBaseUrl(
  projectId: string,
  taskId: string
) {
  return `/projects/${projectId}/tasks/${taskId}/subtasks`;
}

export const subTaskApi = {
  async getAll(
    projectId: string,
    taskId: string
  ): Promise<SubTaskResponse[]> {
    const response =
      await apiClient.get<SubTaskResponse[]>(
        getBaseUrl(projectId, taskId)
      );

    return response.data;
  },

  async getById(
    projectId: string,
    taskId: string,
    subTaskId: string
  ): Promise<SubTaskResponse> {
    const response =
      await apiClient.get<SubTaskResponse>(
        `${getBaseUrl(projectId, taskId)}/${subTaskId}`
      );

    return response.data;
  },

  async create(
    projectId: string,
    taskId: string,
    request: CreateSubTaskRequest
  ): Promise<SubTaskResponse> {
    const response =
      await apiClient.post<SubTaskResponse>(
        getBaseUrl(projectId, taskId),
        request
      );

    return response.data;
  },

  async update(
    projectId: string,
    taskId: string,
    subTaskId: string,
    request: UpdateSubTaskRequest
  ): Promise<SubTaskResponse> {
    const response =
      await apiClient.put<SubTaskResponse>(
        `${getBaseUrl(projectId, taskId)}/${subTaskId}`,
        request
      );

    return response.data;
  },

  async delete(
    projectId: string,
    taskId: string,
    subTaskId: string
  ): Promise<void> {
    await apiClient.delete(
      `${getBaseUrl(projectId, taskId)}/${subTaskId}`
    );
  },

  async updateCompletion(
    projectId: string,
    taskId: string,
    subTaskId: string,
    request: UpdateSubTaskCompletionRequest
  ): Promise<SubTaskResponse> {
    const response =
      await apiClient.patch<SubTaskResponse>(
        `${getBaseUrl(projectId, taskId)}/${subTaskId}/completion`,
        request
      );

    return response.data;
  },

  async reorder(
    projectId: string,
    taskId: string,
    request: ReorderSubTasksRequest
  ): Promise<SubTaskResponse[]> {
    const response =
      await apiClient.patch<SubTaskResponse[]>(
        `${getBaseUrl(projectId, taskId)}/reorder`,
        request
      );

    return response.data;
  },
};