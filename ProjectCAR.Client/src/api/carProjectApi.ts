import apiClient from "./apiClient";

import type {
  CarProjectResponse,
  CarProjectSummaryResponse,
  CarProjectDashboardResponse,
  CreateCarProjectRequest,
  UpdateCarProjectRequest,
} from "../types/carProject";

export const carProjectApi = {
  async getAll(): Promise<CarProjectSummaryResponse[]> {
    const response =
      await apiClient.get<CarProjectSummaryResponse[]>("/projects");

    return response.data;
  },

  async getById(id: string): Promise<CarProjectResponse> {
    const response =
      await apiClient.get<CarProjectResponse>(`/projects/${id}`);

    return response.data;
  },

  async create(
    request: CreateCarProjectRequest
  ): Promise<CarProjectResponse> {
    const response =
      await apiClient.post<CarProjectResponse>("/projects", request);

    return response.data;
  },

  async update(
    id: string,
    request: UpdateCarProjectRequest
  ): Promise<CarProjectResponse> {
    const response =
      await apiClient.put<CarProjectResponse>(
        `/projects/${id}`,
        request
      );

    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/projects/${id}`);
  },

  async getDashboard(
    id: string
  ): Promise<CarProjectDashboardResponse> {
    const response =
      await apiClient.get<CarProjectDashboardResponse>(
        `/projects/${id}/dashboard`
      );

    return response.data;
  },
};