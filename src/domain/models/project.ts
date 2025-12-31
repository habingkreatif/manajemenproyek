
export type ProjectStatus = "Planning" | "In Progress" | "Completed" | "On Hold";

export interface ProjectRole {
  id: string;
  roleName: string; 
  assignedTo?: string; 
  feeType: "Percentage" | "Fixed";
  feeValue: number; 
}


export type RapCategoryKey = 'material' | 'labor' | 'equipment' | 'subcon' | 'overhead' | 'contingency';

// Struktur atomik: Statis vs Realisasi
export interface RapCategoryStats {
  planned: number;   // RAP Awal: Batas budget (Input User)
  committed: number; // Locked: Total dari Request Approved
  realized: number;  // Cashflow: Total dari Transaction Paid
}

export interface Project {
  id: string;

  // 1. Informasi Umum (Income Side)
  info: {
    name: string;
    location: string;
    contractValue: number; // Nilai Kontrak External (Omset)
    startDate: string;
    endDate: string;
    status: ProjectStatus;
    manager: string; // Name or ID
    description?: string;
  };

  // 2. Control Center (Expense Side)
  // Tidak ada field 'totalExpense' atau 'profit' (Derived on UI)
  rap: Record<RapCategoryKey, RapCategoryStats>;
  
  // 3. Metadata
  roles?: ProjectRole[];
  createdAt: string;
  updatedAt: string;
}

// --- Helper: Default Initializer ---

export const createDefaultRapStats = (): RapCategoryStats => ({
  planned: 0,
  committed: 0,
  realized: 0
});

export const createNewProject = (): Omit<Project, 'id'> => ({
  info: {
    name: "",
    location: "",
    contractValue: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: "",
    status: "Planning",
    manager: ""
  },
  rap: {
    material: createDefaultRapStats(),
    labor: createDefaultRapStats(),
    equipment: createDefaultRapStats(),
    subcon: createDefaultRapStats(),
    overhead: createDefaultRapStats(),
    contingency: createDefaultRapStats(),
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});
