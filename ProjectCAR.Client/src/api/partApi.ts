import apiClient from "./apiClient";

import type {
  CreatePartRequest,
  UpdatePartRequest,
  PartResponse,
  PartFilterRequest,
  UpdatePartStatusRequest,
  PartSummaryResponse,
} from "../types/part";

function getBaseUrl(projectId: string) {
  return `/projects/${projectId}/parts`;
}

export const partApi = {
  async getAll(
    projectId: string,
    filter?: PartFilterRequest
  ): Promise<PartResponse[]> {
    const response = await apiClient.get<PartResponse[]>(
      getBaseUrl(projectId),
      { params: filter }
    );

    return response.data;
  },

  async getById(
    projectId: string,
    partId: string
  ): Promise<PartResponse> {
    const response = await apiClient.get<PartResponse>(
      `${getBaseUrl(projectId)}/${partId}`
    );

    return response.data;
  },

  async create(
    projectId: string,
    request: CreatePartRequest
  ): Promise<PartResponse> {
    const response = await apiClient.post<PartResponse>(
      getBaseUrl(projectId),
      request
    );

    return response.data;
  },

  async update(
    projectId: string,
    partId: string,
    request: UpdatePartRequest
  ): Promise<PartResponse> {
    const response = await apiClient.put<PartResponse>(
      `${getBaseUrl(projectId)}/${partId}`,
      request
    );

    return response.data;
  },

  async delete(
    projectId: string,
    partId: string
  ): Promise<void> {
    await apiClient.delete(
      `${getBaseUrl(projectId)}/${partId}`
    );
  },

  async updateStatus(
    projectId: string,
    partId: string,
    request: UpdatePartStatusRequest
  ): Promise<PartResponse> {
    const response = await apiClient.patch<PartResponse>(
      `${getBaseUrl(projectId)}/${partId}/status`,
      request
    );

    return response.data;
  },

  async getSummary(
    projectId: string
  ): Promise<PartSummaryResponse> {
    const response =
      await apiClient.get<PartSummaryResponse>(
        `${getBaseUrl(projectId)}/summary`
      );

    return response.data;
  },
};