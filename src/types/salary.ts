export type RoleType = "Director" | "Project";

export interface Role {
  id: string;
  name: string; // e.g., CEO, Project Manager
  type: RoleType;
  defaultSalary: number; // Monthly salary in IDR
}

export const ROLES: Role[] = [
  // Directors
  { id: "DIR-CEO", name: "CEO", type: "Director", defaultSalary: 50000000 },
  { id: "DIR-CTO", name: "CTO", type: "Director", defaultSalary: 45000000 },
  { id: "DIR-COO", name: "COO", type: "Director", defaultSalary: 45000000 },
  { id: "DIR-CFO", name: "CFO", type: "Director", defaultSalary: 45000000 },
  
  // Project Roles (SO - Site Organization)
  { id: "PROJ-PM", name: "Project Manager", type: "Project", defaultSalary: 25000000 },
  { id: "PROJ-DPM", name: "Deputy Project Manager", type: "Project", defaultSalary: 20000000 },
  { id: "PROJ-QHSE", name: "QHSE Manager", type: "Project", defaultSalary: 18000000 },
  { id: "PROJ-OEM", name: "Office Engineering Manager", type: "Project", defaultSalary: 18000000 },
  { id: "PROJ-CM", name: "Construction Manager", type: "Project", defaultSalary: 20000000 },
  { id: "PROJ-SEM", name: "Site Engineering Manager", type: "Project", defaultSalary: 18000000 },
  { id: "PROJ-SOM", name: "Site Operation Manager", type: "Project", defaultSalary: 18000000 },
  { id: "PROJ-ERP", name: "ERP-Cost Control", type: "Project", defaultSalary: 15000000 },
  { id: "PROJ-WH", name: "Warehouse Manager", type: "Project", defaultSalary: 12000000 },
  { id: "PROJ-SAM", name: "Site Administration Manager", type: "Project", defaultSalary: 15000000 },
];
