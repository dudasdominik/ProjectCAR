import apiClient from "./apiClient";

import type {
  CreateProjectTaskRequest,
  UpdateProjectTaskRequest,
  ProjectTaskResponse,
  ProjectTaskFilterRequest,
  MoveProjectTaskRequest,
  MoveProjectTaskResponse,
} from "../types/projectTask";

function getBaseUrl(projectId: string) {
  return `/projects/${projectId}/tasks`;
}

export const projectTaskApi = {
  async getAll(
    projectId: string,
    filter?: ProjectTaskFilterRequest
  ): Promise<ProjectTaskResponse[]> {
    const response =
      await apiClient.get<ProjectTaskResponse[]>(
        getBaseUrl(projectId),
        { params: filter }
      );

    return response.data;
  },

  async getById(
    projectId: string,
    taskId: string
  ): Promise<ProjectTaskResponse> {
    const response =
      await apiClient.get<ProjectTaskResponse>(
        `${getBaseUrl(projectId)}/${taskId}`
      );

    return response.data;
  },

  async create(
    projectId: string,
    request: CreateProjectTaskRequest
  ): Promise<ProjectTaskResponse> {
    const response =
      await apiClient.post<ProjectTaskResponse>(
        getBaseUrl(projectId),
        request
      );

    return response.data;
  },

  async update(
    projectId: string,
    taskId: string,
    request: UpdateProjectTaskRequest
  ): Promise<ProjectTaskResponse> {
    const response =
      await apiClient.put<ProjectTaskResponse>(
        `${getBaseUrl(projectId)}/${taskId}`,
        request
      );

    return response.data;
  },

  async delete(
    projectId: string,
    taskId: string
  ): Promise<void> {
    await apiClient.delete(
      `${getBaseUrl(projectId)}/${taskId}`
    );
  },

  async toggleFavorite(
    projectId: string,
    taskId: string
  ): Promise<ProjectTaskResponse> {
    const response =
      await apiClient.patch<ProjectTaskResponse>(
        `${getBaseUrl(projectId)}/${taskId}/favorite`
      );

    return response.data;
  },

  async move(
    projectId: string,
    taskId: string,
    request: MoveProjectTaskRequest
  ): Promise<MoveProjectTaskResponse> {
    const response =
      await apiClient.patch<MoveProjectTaskResponse>(
        `${getBaseUrl(projectId)}/${taskId}/move`,
        request
      );

    return response.data;
  },
};