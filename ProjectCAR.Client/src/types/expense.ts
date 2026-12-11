export interface CreateExpenseRequest {
  name: string;
  description: string | null;
  partId: string | null;
  amount: number;
  currency: string;
  exchangeRate: number;
  date: string | null;
}

export type UpdateExpenseRequest = CreateExpenseRequest;

export interface ExpenseResponse {
  id: string;
  carProjectId: string;
  partId: string | null;
  partName: string | null;
  name: string;
  description: string | null;
  amount: number;
  currency: string;
  exchangeRate: number;
  amountInHuf: number;
  date: string;
}

export interface ExpenseSummaryResponse {
  budget: number;
  totalSpent: number;
  remainingBudget: number;
  budgetUsagePercentage: number;
  totalExpenses: number;
}