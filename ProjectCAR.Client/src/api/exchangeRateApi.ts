import apiClient from "./apiClient";

import type {
  ExchangeRateResponse,
} from "../types/exchangeRate";

export const exchangeRateApi = {
  async getRate(
    currency: string,
    signal?: AbortSignal
  ): Promise<ExchangeRateResponse> {
    const response =
      await apiClient.get<ExchangeRateResponse>(
        `/exchange-rates/${encodeURIComponent(
          currency.trim().toUpperCase()
        )}`,
        { signal }
      );

    return response.data;
  },
};