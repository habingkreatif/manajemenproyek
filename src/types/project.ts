export type ProjectStatus = "Planning" | "In Progress" | "Completed" | "On Hold";

export interface Project {
  id: string;
  name: string;
  location: string;
  budget: number;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  progress: number; // 0-100
  manager: string; // Name of the Project Manager
  description?: string;
  manpower?: number;
}
