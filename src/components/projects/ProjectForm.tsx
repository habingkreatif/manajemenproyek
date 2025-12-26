"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Project, ProjectRole } from "@/domain/models/project";
import { CalendarIcon, Save, Plus, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { RTDBTransactionRepository } from "@/data/repositories/transactionRepository";
import { Transaction } from "@/domain/models/transaction";
import { Director } from "@/domain/models/director";
import { RTDBDirectorRepository } from "@/data/repositories/directorRepository";


interface ProjectFormProps {
  initialData?: Partial<Project>;
  isEditing?: boolean;
}

export function ProjectForm({ initialData, isEditing = false }: ProjectFormProps) {
  const router = useRouter();
  const repo = new RTDBProjectRepository();
  const txRepo = new RTDBTransactionRepository();
  const directorRepo = new RTDBDirectorRepository();
  
  const [directors, setDirectors] = useState<Director[]>([]);

  const [formData, setFormData] = useState<Partial<Project>>(
    initialData || {
      name: "",
      location: "",
      budget: 0,
      startDate: "",
      endDate: "",
      status: "Planning",
      progress: 0,
      manager: "",
      description: "",
      manpower: 0,
      roles: [],
      companyIncome: { type: "Percentage", value: 10 } // Default 10%
    }
  );



  const [roles, setRoles] = useState<ProjectRole[]>(initialData?.roles || []);

  // Predefined roles list
  const ROLE_OPTIONS = [
    "Project Manager",
    "Deputy Project Manager",
    "QHSE",
    "Office Engineer Manager (OEM)",
    "Construction Manager (CM)",
    "Site Engineering Manager (SEM)",
    "Site Operation Manager (SOM)",
    "ERP-Cost Control",
    "Warehouse",
    "Site Administration Manager (SAM)"
  ];

  useEffect(() => {
    directorRepo.getDirectors().then(setDirectors);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "budget" || name === "progress" || name === "manpower" ? Number(value) : value,
    }));
  };

  const handleAddRole = () => {
    setRoles([...roles, { 
        id: Date.now().toString(), 
        roleName: ROLE_OPTIONS[0], 
        assignedTo: "", 
        feeType: "Percentage", 
        feeValue: 0 
    }]);
  };

  const handleRemoveRole = (id: string) => {
    setRoles(roles.filter(r => r.id !== id));
  };

  const handleRoleChange = (id: string, field: keyof ProjectRole, value: string | number) => {
    setRoles(roles.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const calculateRoleFee = (role: ProjectRole, projectBudget: number) => {
      if (role.feeType === "Fixed") return role.feeValue;
      return (role.feeValue / 100) * projectBudget;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const projectData = { ...formData, roles: roles } as Project;

        if (isEditing && initialData?.id) {
            await repo.updateProject(initialData.id, projectData);
        } else {
            // New project
            await repo.createProject(projectData);
            
            // Auto-create Transaction for Budget
            if (projectData.budget > 0) {
                const newTx: Transaction = {
                    id: `tx-${Date.now()}`,
                    date: new Date().toISOString().split('T')[0],
                    type: "Income",
                    category: "Project Payment",
                    amount: projectData.budget,
                    description: `Initial Budget: ${projectData.name}`,
                    status: "Completed",
                    relatedProjectId: projectData.id // Note: projectData.id might be empty here if repo generates it.
                    // Ideally we get the ID back from createProject but for now this is loosely coupled.
                };
                await txRepo.createTransaction(newTx);
            }
        }
        router.push("/projects");
    } catch (error) {
        console.error("Error saving project:", error);
        alert("Failed to save project.");
    }
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Project" : "Create New Project"}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Grand City Mall Renovation"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                placeholder="e.g., Jakarta Selatan"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="manager">Project Manager</Label>
              <Input
                id="manager"
                name="manager"
                placeholder="Manager Name"
                value={formData.manager}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="budget">Budget (IDR)</Label>
              <Input
                id="budget"
                name="budget"
                type="number"
                placeholder="0"
                value={formData.budget}
                onChange={handleChange}
              />
              {!isEditing && <p className="text-[10px] text-muted-foreground">Will be auto-added to Transactions as Income.</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="manpower">Estimated Manpower</Label>
              <Input
                id="manpower"
                name="manpower"
                type="number"
                placeholder="0"
                value={formData.manpower}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
               <Label htmlFor="progress">Progress (%)</Label>
               <Input
                 id="progress"
                 name="progress"
                 type="number"
                 min="0"
                 max="100"
                 value={formData.progress}
                 onChange={handleChange}
               />
            </div>
          </div>
          
           {/* Company Income Settings */}
           <div className="grid gap-4 md:grid-cols-2">
             <div className="space-y-2">
               <Label>Company Income Type</Label>
               <select
                 className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                 value={formData.companyIncome?.type || "Percentage"}
                 onChange={(e) => {
                     const newType = e.target.value as "Percentage" | "Fixed";
                     setFormData(prev => ({
                        ...prev,
                        companyIncome: { value: prev.companyIncome?.value || 0, type: newType }
                     }));
                 }}
               >
                 <option value="Percentage">Percentage of Budget (%)</option>
                 <option value="Fixed">Fixed Amount (IDR)</option>
               </select>
             </div>
             <div className="space-y-2">
               <Label>Company Income Value</Label>
               <Input
                 type="number"
                 value={formData.companyIncome?.value || 0}
                 onChange={(e) => setFormData(prev => ({
                     ...prev,
                     companyIncome: { ...prev.companyIncome!, value: Number(e.target.value) }
                 }))}
               />
               <p className="text-[10px] text-muted-foreground">
                   Est: {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(
                       formData.companyIncome?.type === "Fixed" 
                       ? (formData.companyIncome?.value || 0)
                       : ((formData.companyIncome?.value || 0) / 100) * (formData.budget || 0)
                   )}
               </p>
             </div>
           </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <div className="relative">
                <Input
                  id="startDate"
                  name="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <div className="relative">
                 <Input
                  id="endDate"
                  name="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Scope of Work)</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Describe the project details..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          {/* Dynamic Roles Section */}
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center justify-between">
                <Label className="text-lg font-semibold flex items-center">
                    <Users className="mr-2 h-4 w-4" /> Project Team Roles
                </Label>
                <Button type="button" size="sm" variant="outline" onClick={handleAddRole}>
                    <Plus className="h-4 w-4 mr-2" /> Add Role
                </Button>
            </div>
            
            {roles.length === 0 && <p className="text-sm text-muted-foreground italic">No specific roles added yet.</p>}

            <div className="space-y-3">
                {roles.map((role, index) => (
                    <div key={role.id} className="grid grid-cols-12 gap-2 items-start border p-3 rounded-md bg-muted/20">
                        <div className="col-span-3">
                            <Label className="text-xs">Role</Label>
                            <select
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                value={role.roleName}
                                onChange={(e) => handleRoleChange(role.id, "roleName", e.target.value)}
                            >
                                {ROLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                        </div>
                        <div className="col-span-3">
                            <Label className="text-xs">Assigned To</Label>
                            <select
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                value={role.assignedTo || ""}
                                onChange={(e) => handleRoleChange(role.id, "assignedTo", e.target.value)}
                            >
                                <option value="">Select Personnel</option>
                                {directors.map(d => <option key={d.id} value={d.id}>{d.name} ({d.position})</option>)}
                            </select>
                        </div>
                        <div className="col-span-2">
                             <Label className="text-xs">Fee Type</Label>
                             <select
                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                value={role.feeType}
                                onChange={(e) => handleRoleChange(role.id, "feeType", e.target.value)}
                            >
                                <option value="Percentage">Percentage (%)</option>
                                <option value="Fixed">Fixed Amount</option>
                            </select>
                        </div>
                        <div className="col-span-3">
                            <Label className="text-xs">Value</Label>
                             <div className="flex gap-2 items-center">
                                <Input 
                                    type="number"
                                    value={role.feeValue} 
                                    onChange={(e) => handleRoleChange(role.id, "feeValue", Number(e.target.value))}
                                    placeholder="0"
                                    className="h-9"
                                />
                                {role.feeType === "Percentage" && <span className="text-sm font-bold">%</span>}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">
                                Est: {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(calculateRoleFee(role, formData.budget || 0))}
                            </p>
                        </div>
                        <div className="col-span-1 pt-6 text-center">
                             <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveRole(role.id)}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                             </Button>
                        </div>
                    </div>
                ))}
            </div>
          </div>

        </CardContent>
        <CardFooter className="flex justify-end gap-4">
          <Button variant="outline" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit">
            <Save className="h-4 w-4 mr-2" />
            {isEditing ? "Save Changes" : "Create Project"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
