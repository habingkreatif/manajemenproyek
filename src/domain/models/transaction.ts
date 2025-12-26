export type TransactionType = "Income" | "Expense";
export type TransactionCategory = "Operational" | "Salary" | "Material" | "Equipment" | "Project Payment" | "Indebtedness" | "Other";

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  description: string;
  relatedProjectId?: string; // Optional: link to a specific project
  status: "Pending" | "Completed" | "Cancelled";
}
