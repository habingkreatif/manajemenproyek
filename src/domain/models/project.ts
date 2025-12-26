export type ProjectStatus = "Planning" | "In Progress" | "Completed" | "On Hold";

export interface Project {
  id: string;
  name: string;
  location: string;
  budget: number;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  progress: number;
  manager: string;
  description?: string;
  manpower?: number;
  roles?: ProjectRole[];
  companyIncome?: {
    type: "Percentage" | "Fixed";
    value: number;
  };
}

export interface ProjectRole {
  id: string;
  roleName: string; // e.g. "PROJECT MANAGER"
  assignedTo?: string; // Director ID
  feeType: "Percentage" | "Fixed";
  feeValue: number; // Percentage (0-100) or Fixed Amount
}
