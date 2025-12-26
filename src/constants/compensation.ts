export interface CompensationRule {
    role: string;
    category: "Board" | "Office" | "Project";
    percentage: number; // The base percentage (e.g. 0.150 for 0.150%)
    formulaDescription: string;
}

export const COMPENSATION_RULES: CompensationRule[] = [
    // Board of Directors
    { role: "Chief Executive Officer", category: "Board", percentage: 0.150, formulaDescription: "(0.150%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },
    { role: "Chief Financial Officer", category: "Board", percentage: 0.125, formulaDescription: "(0.125%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },
    { role: "Chief Operating Officer", category: "Board", percentage: 0.125, formulaDescription: "(0.125%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },
    { role: "Chief Technology Officer", category: "Board", percentage: 0.125, formulaDescription: "(0.125%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },

    // Office Management
    { role: "Finance & Accounting", category: "Office", percentage: 0.100, formulaDescription: "(0.100%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },
    { role: "Technic", category: "Office", percentage: 0.100, formulaDescription: "(0.100%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },
    { role: "Quality Health and Safety", category: "Office", percentage: 0.100, formulaDescription: "(0.100%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },
    { role: "Supply Chain Equipment", category: "Office", percentage: 0.100, formulaDescription: "(0.100%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },
    { role: "Technology & Information System", category: "Office", percentage: 0.100, formulaDescription: "(0.100%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },
    { role: "Digital Marketing", category: "Office", percentage: 0.100, formulaDescription: "(0.100%) X (NILAI KONTRAK) / (4) + (BONUS PROYEK 1)" },

    // Project Team
    { role: "Project Manager", category: "Project", percentage: 0.150, formulaDescription: "(0.15%) X (NILAI KONTRAK) / 4" },
    { role: "Deputy Project Manager", category: "Project", percentage: 0.125, formulaDescription: "(0.125%) X (NILAI KONTRAK) / 4" },
    { role: "QHSE", category: "Project", percentage: 0.115, formulaDescription: "(0.115%) X (NILAI KONTRAK) / 4" },
    { role: "Construction Manager (CM)", category: "Project", percentage: 0.100, formulaDescription: "(0.100%) X (NILAI KONTRAK) / 4" },
    { role: "Office Engineer Manager (OEM)", category: "Project", percentage: 0.100, formulaDescription: "(0.100%) X (NILAI KONTRAK) / 4" },
    { role: "Site Engineering Manager (SEM)", category: "Project", percentage: 0.075, formulaDescription: "(0.075%) X (NILAI KONTRAK) / 4" },
    { role: "Site Operation Manager (SOM)", category: "Project", percentage: 0.075, formulaDescription: "(0.075%) X (NILAI KONTRAK) / 4" },
    { role: "ERP-Cost Control", category: "Project", percentage: 0.075, formulaDescription: "(0.075%) X (NILAI KONTRAK) / 4" },
    { role: "Warehouse", category: "Project", percentage: 0.075, formulaDescription: "(0.075%) X (NILAI KONTRAK) / 4" },
    { role: "Site Administration Manager (SAM)", category: "Project", percentage: 0.075, formulaDescription: "(0.075%) X (NILAI KONTRAK) / 4" },
];

export const getCompensationRule = (roleName: string): CompensationRule | undefined => {
    return COMPENSATION_RULES.find(r => r.role.toLowerCase() === roleName.toLowerCase());
};

export const STANDARD_PROJECT_ROLES = COMPENSATION_RULES.filter(r => r.category === "Project").map(r => r.role);
