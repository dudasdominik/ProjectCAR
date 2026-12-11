export const PartStatus = {
  Needed: 0,
  Ordered: 1,
  Received: 2,
  Installed: 3,
} as const;

export type PartStatus =
  (typeof PartStatus)[keyof typeof PartStatus];

export const partStatusLabels: Record<PartStatus, string> = {
  0: "Beszerzendő",
  1: "Megrendelve",
  2: "Megérkezett",
  3: "Beszerelve",
};

export const partStatusColors: Record<PartStatus, string> = {
  0: "text-text-secondary bg-background",
  1: "text-warning bg-warning/10",
  2: "text-info bg-info/10",
  3: "text-success bg-success/10",
};

export const supportedCurrencies = [
  "HUF",
  "EUR",
  "USD",
  "GBP",
  "CHF",
  "PLN",
  "CZK",
  "RON",
] as const;

export interface CreatePartRequest {
  name: string;
  manufacturer: string | null;
  partNumber: string | null;
  description: string | null;
  projectTaskId: string | null;
  quantity: number;
  unitPrice: number;
  currency: string;
  productUrl: string | null;
  supplier: string | null;
  status: PartStatus;
}

export type UpdatePartRequest = CreatePartRequest;

export interface PartResponse {
  id: string;
  carProjectId: string;
  projectTaskId: string | null;
  projectTaskTitle: string | null;
  name: string;
  manufacturer: string | null;
  partNumber: string | null;
  description: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: string;
  productUrl: string | null;
  supplier: string | null;
  status: PartStatus;
  orderedAt: string | null;
  receivedAt: string | null;
  installedAt: string | null;
}

export interface PartFilterRequest {
  search?: string;
  status?: PartStatus;
  projectTaskId?: string;
  manufacturer?: string;
  supplier?: string;
  currency?: string;
}

export interface UpdatePartStatusRequest {
  status: PartStatus;
}

export interface PartCurrencySummaryResponse {
  currency: string;
  totalValue: number;
  neededValue: number;
  orderedValue: number;
  receivedValue: number;
  installedValue: number;
}

export interface PartSummaryResponse {
  totalParts: number;
  totalQuantity: number;
  neededParts: number;
  orderedParts: number;
  receivedParts: number;
  installedParts: number;
  installationProgressPercentage: number;
  currencySummaries: PartCurrencySummaryResponse[];
}