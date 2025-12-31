"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Project, createNewProject, RapCategoryKey } from "@/domain/models/project";
import { Save, Plus, Trash2, Users, Coins, Calculator } from "lucide-react";
import { useRouter } from "next/navigation";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { Director } from "@/domain/models/director";
import { RTDBDirectorRepository } from "@/data/repositories/directorRepository";

interface ProjectFormProps {
  initialData?: Project;
  isEditing?: boolean;
}

export function ProjectForm({ initialData, isEditing = false }: ProjectFormProps) {
  const router = useRouter();
  const repo = new RTDBProjectRepository();
  const directorRepo = new RTDBDirectorRepository();
  
  const [directors, setDirectors] = useState<Director[]>([]);

  // Initialize with V2 Structure
  // IMPORTANT: We cast to 'any' temporarily if initialData is old V1 structure to avoid crash, 
  // but ideally we should migrate data. Here we assume new projects or manual fix.
  const [formData, setFormData] = useState<Project>(() => {
      if (initialData) return initialData;
      return { id: "new", ...createNewProject() }; 
  });

  useEffect(() => {
    directorRepo.getDirectors().then(setDirectors);
  }, []);

  const handleInfoChange = (field: keyof Project['info'], value: any) => {
    setFormData(prev => ({
        ...prev,
        info: { ...prev.info, [field]: value }
    }));
  };

  const handleRapChange = (category: RapCategoryKey, value: number) => {
    setFormData(prev => ({
        ...prev,
        rap: {
            ...prev.rap,
            [category]: {
                ...prev.rap[category],
                planned: value
            }
        }
    }));
  };

  const calculateTotalRap = () => {
      if (!formData.rap) return 0;
      return Object.values(formData.rap).reduce((acc, curr) => acc + (curr.planned || 0), 0);
  };

  const calculateProjectProfit = () => {
      return (formData.info.contractValue || 0) - calculateTotalRap();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        if (isEditing && initialData?.id) {
            await repo.updateProject(initialData.id, formData);
        } else {
            // Create New
            await repo.createProject(formData);
        }
        router.push("/projects");
    } catch (error) {
        console.error("Error saving project:", error);
        alert("Failed to save project.");
    }
  };

  return (
    <Card className="max-w-5xl mx-auto border-t-4 border-t-primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            {isEditing ? "Edit Project" : "Create New Project"}
            {isEditing && <span className="text-sm font-normal text-muted-foreground ml-2">ID: {initialData?.id}</span>}
        </CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-8">
          
          {/* SECTION 1: CONTRACT INFO (INCOME) */}
          <div className="space-y-4">
              <div className="flex items-center border-b pb-2">
                  <Coins className="mr-2 h-5 w-5 text-green-600" />
                  <h3 className="font-semibold text-lg">Contract Information (Omset)</h3>
              </div>
              
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Project Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Renovasi Rumah Mewah Pondok Indah"
                    value={formData.info.name}
                    onChange={(e) => handleInfoChange("name", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="contractValue" className="text-green-700 font-bold">Contract Value (IDR)</Label>
                    <Input
                        id="contractValue"
                        type="number"
                        className="font-bold text-lg"
                        placeholder="0"
                        value={formData.info.contractValue}
                        onChange={(e) => handleInfoChange("contractValue", Number(e.target.value))}
                    />
                     <p className="text-xs text-muted-foreground">Nilai SPK / Omset yang disepakati dengan Owner.</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                 <div className="space-y-2">
                    <Label>Location</Label>
                    <Input 
                        value={formData.info.location} 
                        onChange={(e) => handleInfoChange("location", e.target.value)} 
                    />
                 </div>
                 <div className="space-y-2">
                    <Label>Status</Label>
                    <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={formData.info.status}
                        onChange={(e) => handleInfoChange("status", e.target.value)}
                    >
                        <option value="Planning">Planning</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="On Hold">On Hold</option>
                    </select>
                 </div>
                 <div className="space-y-2">
                    <Label>Manager</Label>
                    <Input 
                        value={formData.info.manager} 
                        onChange={(e) => handleInfoChange("manager", e.target.value)} 
                    />
                 </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input type="date" value={formData.info.startDate} onChange={(e) => handleInfoChange("startDate", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input type="date" value={formData.info.endDate} onChange={(e) => handleInfoChange("endDate", e.target.value)} />
                  </div>
              </div>
          </div>

          {/* SECTION 2: RAP PLANNER (EXPENSE) */}
          <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                  <div className="flex items-center">
                    <Calculator className="mr-2 h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-lg">RAP (Internal Budget Plan)</h3>
                  </div>
                  <div className="text-right">
                      <span className="text-xs text-muted-foreground block">Total RAP</span>
                      <span className="font-bold text-lg text-blue-700">
                          {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(calculateTotalRap())}
                      </span>
                  </div>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                 {/* Material */}
                 <div className="space-y-2 p-3 border rounded-lg bg-slate-50">
                    <Label className="font-semibold">Material Budget</Label>
                    <Input 
                        type="number" 
                        value={formData.rap.material.planned} 
                        onChange={(e) => handleRapChange("material", Number(e.target.value))} 
                    />
                    <p className="text-[10px] text-muted-foreground">Semen, Besi, Pasir, dll.</p>
                 </div>

                 {/* Labor */}
                 <div className="space-y-2 p-3 border rounded-lg bg-slate-50">
                    <Label className="font-semibold">Labor (Upah)</Label>
                    <Input 
                        type="number" 
                        value={formData.rap.labor.planned} 
                        onChange={(e) => handleRapChange("labor", Number(e.target.value))} 
                    />
                     <p className="text-[10px] text-muted-foreground">Mandor, Tukang, Harian.</p>
                 </div>

                 {/* Equipment */}
                 <div className="space-y-2 p-3 border rounded-lg bg-slate-50">
                    <Label className="font-semibold">Equipment (Alat)</Label>
                    <Input 
                        type="number" 
                        value={formData.rap.equipment.planned} 
                        onChange={(e) => handleRapChange("equipment", Number(e.target.value))} 
                    />
                     <p className="text-[10px] text-muted-foreground">Sewa alat berat, beli alat kecil.</p>
                 </div>

                 {/* Subcon */}
                 <div className="space-y-2 p-3 border rounded-lg bg-slate-50">
                    <Label className="font-semibold">Subcontractor</Label>
                    <Input 
                        type="number" 
                        value={formData.rap.subcon.planned} 
                        onChange={(e) => handleRapChange("subcon", Number(e.target.value))} 
                    />
                     <p className="text-[10px] text-muted-foreground">Pekerjaan borongan ke pihak ke-3.</p>
                 </div>

                 {/* Overhead */}
                 <div className="space-y-2 p-3 border rounded-lg bg-slate-50">
                    <Label className="font-semibold">Overhead Lapangan</Label>
                    <Input 
                        type="number" 
                        value={formData.rap.overhead.planned} 
                        onChange={(e) => handleRapChange("overhead", Number(e.target.value))} 
                    />
                     <p className="text-[10px] text-muted-foreground">Listrik, Air, Makan, Mess.</p>
                 </div>

                 {/* Contingency */}
                 <div className="space-y-2 p-3 border rounded-lg bg-slate-50">
                    <Label className="font-semibold">Contingency (Darurat)</Label>
                    <Input 
                        type="number" 
                        value={formData.rap.contingency.planned} 
                        onChange={(e) => handleRapChange("contingency", Number(e.target.value))} 
                    />
                     <p className="text-[10px] text-muted-foreground">Dana tak terduga.</p>
                 </div>
              </div>
          </div>

          {/* PROFIT ESTIMATION */}
          <div className="bg-muted/30 p-4 rounded-lg flex items-center justify-between border">
               <div>
                   <h4 className="font-semibold">Estimated Gross Profit</h4>
                   <p className="text-xs text-muted-foreground">Contract Value - Total RAP</p>
               </div>
               <div className={`text-2xl font-bold ${calculateProjectProfit() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                   {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(calculateProjectProfit())}
               </div>
          </div>

        </CardContent>
        <CardFooter className="flex justify-end gap-4 bg-muted/10 py-4">
          <Button variant="outline" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" size="lg">
            <Save className="h-4 w-4 mr-2" />
            {isEditing ? "Save Changes" : "Start Project"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
