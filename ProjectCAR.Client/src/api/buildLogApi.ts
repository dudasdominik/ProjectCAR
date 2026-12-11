import apiClient from "./apiClient";

import type {
  CreateBuildLogRequest,
  UpdateBuildLogRequest,
  BuildLogResponse,
} from "../types/buildLog";

function getBaseUrl(projectId: string) {
  return `/projects/${projectId}/build-logs`;
}

export const buildLogApi = {
  async getAll(
    projectId: string
  ): Promise<BuildLogResponse[]> {
    const response = await apiClient.get<BuildLogResponse[]>(
      getBaseUrl(projectId)
    );

    return response.data;
  },

  async getById(
    projectId: string,
    logId: string
  ): Promise<BuildLogResponse> {
    const response = await apiClient.get<BuildLogResponse>(
      `${getBaseUrl(projectId)}/${logId}`
    );

    return response.data;
  },

  async create(
    projectId: string,
    request: CreateBuildLogRequest
  ): Promise<BuildLogResponse> {
    const response = await apiClient.post<BuildLogResponse>(
      getBaseUrl(projectId),
      request
    );

    return response.data;
  },

  async update(
    projectId: string,
    logId: string,
    request: UpdateBuildLogRequest
  ): Promise<BuildLogResponse> {
    const response = await apiClient.put<BuildLogResponse>(
      `${getBaseUrl(projectId)}/${logId}`,
      request
    );

    return response.data;
  },

  async delete(
    projectId: string,
    logId: string
  ): Promise<void> {
    await apiClient.delete(
      `${getBaseUrl(projectId)}/${logId}`
    );
  },
};