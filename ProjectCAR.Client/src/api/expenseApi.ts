import apiClient from "./apiClient";

import type {
  CreateExpenseRequest,
  UpdateExpenseRequest,
  ExpenseResponse,
  ExpenseSummaryResponse,
} from "../types/expense";

function getBaseUrl(projectId: string) {
  return `/projects/${projectId}/expenses`;
}

export const expenseApi = {
  async getAll(
    projectId: string
  ): Promise<ExpenseResponse[]> {
    const response = await apiClient.get<ExpenseResponse[]>(
      getBaseUrl(projectId)
    );

    return response.data;
  },

  async getById(
    projectId: string,
    expenseId: string
  ): Promise<ExpenseResponse> {
    const response = await apiClient.get<ExpenseResponse>(
      `${getBaseUrl(projectId)}/${expenseId}`
    );

    return response.data;
  },

  async create(
    projectId: string,
    request: CreateExpenseRequest
  ): Promise<ExpenseResponse> {
    const response = await apiClient.post<ExpenseResponse>(
      getBaseUrl(projectId),
      request
    );

    return response.data;
  },

  async update(
    projectId: string,
    expenseId: string,
    request: UpdateExpenseRequest
  ): Promise<ExpenseResponse> {
    const response = await apiClient.put<ExpenseResponse>(
      `${getBaseUrl(projectId)}/${expenseId}`,
      request
    );

    return response.data;
  },

  async delete(
    projectId: string,
    expenseId: string
  ): Promise<void> {
    await apiClient.delete(
      `${getBaseUrl(projectId)}/${expenseId}`
    );
  },

  async getSummary(
    projectId: string
  ): Promise<ExpenseSummaryResponse> {
    const response =
      await apiClient.get<ExpenseSummaryResponse>(
        `${getBaseUrl(projectId)}/summary`
      );

    return response.data;
  },
};