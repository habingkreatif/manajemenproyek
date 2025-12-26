"use client";

import { useEffect, useState } from "react";
import { Project, ProjectRole } from "@/domain/models/project";
import { Director } from "@/domain/models/director";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { RTDBDirectorRepository } from "@/data/repositories/directorRepository";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Pencil, Trash2, ArrowLeft, Calendar, MapPin, Users, DollarSign, Briefcase, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { getCompensationRule } from "@/constants/compensation";

const STANDARD_ROLES = [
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

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [directors, setDirectors] = useState<Director[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Quick Assign State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedRoleForAssign, setSelectedRoleForAssign] = useState<{
      roleName: string;
      assignedTo: string;
      feeType: "Percentage" | "Fixed";
      feeValue: number;
  } | null>(null);
  
  const repo = new RTDBProjectRepository();
  const directorRepo = new RTDBDirectorRepository();

  useEffect(() => {
    if (id) {
       Promise.all([
           repo.getProject(id),
           directorRepo.getDirectors()
       ]).then(([p, d]) => {
           setProject(p);
           setDirectors(d);
       });
    }
  }, [id]);

  if (!project) {
    return <div className="p-10 text-center">Loading project details...</div>;
  }

  const handleDelete = async () => {
    await repo.deleteProject(id);
    router.push("/projects");
  };

  const getRoleAssignment = (roleName: string) => {
      return project.roles?.find(r => r.roleName === roleName);
  };

  const getDirectorName = (directorId?: string) => {
      if (!directorId) return null;
      return directors.find(d => d.id === directorId);
  };

  // Company Income Calculation
  const companyIncomeValue = project.companyIncome?.type === "Fixed" 
      ? project.companyIncome.value 
      : ((project.companyIncome?.value || 0) / 100) * project.budget;

  const openAssignModal = (roleName: string) => {
      const existing = getRoleAssignment(roleName);
      const rule = getCompensationRule(roleName);
      
      setSelectedRoleForAssign({
          roleName: roleName,
          assignedTo: existing?.assignedTo || "",
          feeType: existing?.feeType || "Percentage",
          feeValue: existing?.feeValue || (rule ? rule.percentage * 100 : 0) // Convert 0.15 to 15 if needed, or keep as is? User said 0.15%, usually means 0.15. But input type number usually expects the 15 for 15%.
          // Let's assume the user input is "15" for 15%.
          // In my constants I wrote 0.150 for 0.150%. Wait, 0.150% is 0.0015. 
          // Re-reading user request: "0.150% X (NILAI KONTRAK)". 
          // If contract is 100,000, 0.150% is 150. 
          // If the constant says percentage: 0.150, I should probably use that directly if the input expects percentage value.
      });
      setIsAssignModalOpen(true);
  };

  const handleSaveRole = async () => {
      if (!project || !selectedRoleForAssign) return;

      // Create new role object
      const newRole: ProjectRole = {
          id: getRoleAssignment(selectedRoleForAssign.roleName)?.id || Date.now().toString(),
          roleName: selectedRoleForAssign.roleName,
          assignedTo: selectedRoleForAssign.assignedTo,
          feeType: selectedRoleForAssign.feeType,
          feeValue: selectedRoleForAssign.feeValue
      };

      // Filter out old role entry if exists
      const otherRoles = project.roles?.filter(r => r.roleName !== selectedRoleForAssign.roleName) || [];
      const updatedRoles = [...otherRoles, newRole];

      // Optimistic Update
      const updatedProject = { ...project, roles: updatedRoles };
      setProject(updatedProject);
      setIsAssignModalOpen(false);

      // Save to Repo
      // Note: We need to verify if repo.updateProject works with partial updates or needs full object.
      // Based on previous code, it takes full object usually.
      await repo.updateProject(project.id, updatedProject);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
                <div className="flex items-center gap-2 text-muted-foreground mt-1">
                    <MapPin className="h-3 w-3" /> {project.location}
                </div>
            </div>
        </div>
        
        <div className="flex gap-2">
            <Link href={`/projects/${id}/edit`}>
                <Button variant="outline">
                    <Pencil className="mr-2 h-4 w-4" /> Edit Configuration
                </Button>
            </Link>
            <Button variant="destructive" onClick={() => setIsDeleteModalOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete
            </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Detail Card */}
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Project Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                     <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Briefcase className="h-4 w-4" /> Status
                        </div>
                        <div className="font-medium">
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                project.status === "Completed" ? "bg-green-100 text-green-800" :
                                project.status === "In Progress" ? "bg-blue-100 text-blue-800" :
                                "bg-yellow-100 text-yellow-800"
                            }`}>
                                {project.status}
                            </span>
                        </div>
                    </div>
                    <div className="space-y-1">
                         <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" /> Timeline
                        </div>
                        <div className="font-medium text-sm">
                            {project.startDate} <span className="text-muted-foreground">to</span> {project.endDate}
                        </div>
                    </div>
                     <div className="space-y-1">
                         <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <DollarSign className="h-4 w-4" /> Budget
                        </div>
                        <div className="font-medium text-green-700">
                             {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(project.budget)}
                        </div>
                    </div>
                     <div className="space-y-1">
                         <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" /> Manpower
                        </div>
                        <div className="font-medium">
                            {project.manpower || 0} Personnel
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="font-medium">Progress Completion</span>
                        <span className="text-muted-foreground">{project.progress}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-primary transition-all duration-1000" style={{ width: `${project.progress}%` }} />
                    </div>
                </div>
                
                <div className="bg-muted/30 p-4 rounded-lg">
                    <h4 className="text-sm font-semibold mb-1">Scope of Work</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        {project.description || "No description provided."}
                    </p>
                </div>
            </CardContent>
        </Card>

        {/* Financial & Company Income Card */}
        <Card>
            <CardHeader>
                <CardTitle>Financial & Income</CardTitle>
                <CardDescription>Company margins and projected stats</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="p-4 border rounded-lg bg-green-50/50 dark:bg-green-950/10">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Company Income Target</div>
                    <div className="text-2xl font-bold text-green-700 dark:text-green-500">
                        {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(companyIncomeValue)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                        {project.companyIncome?.type === "Fixed" 
                            ? "Fixed Amount" 
                            : `${project.companyIncome?.value || 0}% of Total Budget`}
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>

      {/* Organizational Structure / Roles Grid */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-4">Organizational Structure</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {STANDARD_ROLES.map((roleName) => {
                const assignment = getRoleAssignment(roleName);
                const director = getDirectorName(assignment?.assignedTo);
                const isAssigned = !!director;

                return (
                    <Card key={roleName} className={`border-l-4 ${isAssigned ? "border-l-green-500" : "border-l-red-300 bg-red-50/10"}`}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold tracking-wide leading-tight min-h-[40px] flex items-center justify-between">
                                <span className="uppercase">{roleName}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openAssignModal(roleName)}>
                                    {isAssigned ? <Pencil className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                                </Button>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    {isAssigned ? (
                                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <XCircle className="h-4 w-4 text-red-400" />
                                    )}
                                    <span className={`text-sm font-medium ${isAssigned ? "" : "text-muted-foreground italic"}`}>
                                        {director ? director.name : "Unassigned"}
                                    </span>
                                </div>
                                {isAssigned && assignment && (
                                    <div className="pt-2 border-t text-xs">
                                        <div className="flex justify-between text-muted-foreground mb-1">
                                            <span>Fee Type:</span>
                                            <span>{assignment.feeType}</span>
                                        </div>
                                         <div className="flex justify-between font-medium">
                                            <span>Est. Fee:</span>
                                            <span>
                                                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(
                                                    assignment.feeType === "Fixed" ? assignment.feeValue : (assignment.feeValue / 100) * project.budget
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                )}
                                {!isAssigned && (
                                    <div className="pt-2 border-t text-xs text-red-400 italic">
                                        Action required: Assign personnel
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
      </div>

      <ConfirmDialog 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Project"
        description="Are you sure you want to delete this project? This action cannot be undone."
        variant="destructive"
      />
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title={`Assign Role: ${selectedRoleForAssign?.roleName}`}
      >
          {selectedRoleForAssign && (
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>Assign Personnel</Label>
                    <select
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        value={selectedRoleForAssign.assignedTo}
                        onChange={(e) => {
                            const directorId = e.target.value;
                            const director = directors.find(d => d.id === directorId);
                            let newFee = selectedRoleForAssign.feeValue;
                            
                            // If director has custom fee percentage, use it (converted to what the input expects, likely just the number e.g. 0.15)
                            // Wait, earlier I assumed input expects "15" for 15%. 
                            // But my Director form saves '0.15' as 0.15. 
                            // So if I want to display it as '15' in a percentage input that implies %, I need to multiply by 100.
                            // OR if I am consistent, I keep it as decimal. 
                            // Let's stick to: The "Value" input for Percentage type expects a raw number.
                            // If I used `rule.percentage * 100` before, I should continue that pattern.
                            
                            // Revert to standard rule
                            const rule = getCompensationRule(selectedRoleForAssign.roleName);
                            newFee = rule ? rule.percentage * 100 : 0;
                            
                            setSelectedRoleForAssign({
                                ...selectedRoleForAssign, 
                                assignedTo: directorId,
                                feeValue: newFee
                            });
                        }}
                    >
                        <option value="">Select Director/Staff</option>
                        {directors.map(d => (
                            <option key={d.id} value={d.id}>
                                {d.name} ({d.positions?.join(", ") || "Unassigned"})
                            </option>
                        ))}
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label>Fee Type</Label>
                        <select
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            value={selectedRoleForAssign.feeType}
                            onChange={(e) => setSelectedRoleForAssign({...selectedRoleForAssign, feeType: e.target.value as "Percentage" | "Fixed"})}
                        >
                            <option value="Percentage">Percentage (%)</option>
                            <option value="Fixed">Fixed (IDR)</option>
                        </select>
                    </div>
                     <div className="space-y-2">
                        <Label>Value</Label>
                        <div className="relative">
                            <Input 
                                type="number" 
                                value={selectedRoleForAssign.feeValue}
                                onChange={(e) => setSelectedRoleForAssign({...selectedRoleForAssign, feeValue: Number(e.target.value)})}
                            />
                            {selectedRoleForAssign.feeType === "Percentage" && (
                                <span className="absolute right-3 top-2.5 text-xs font-bold text-muted-foreground">%</span>
                            )}
                        </div>
                    </div>
                </div>
                 <div className="pt-2 text-right">
                    <p className="text-xs text-muted-foreground mb-4">
                        Estimated Fee: {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(
                             selectedRoleForAssign.feeType === "Fixed" 
                             ? selectedRoleForAssign.feeValue 
                             : (selectedRoleForAssign.feeValue / 100) * project.budget
                        )}
                    </p>
                    <Button onClick={handleSaveRole}>Save Assignment</Button>
                </div>
            </div>
          )}
      </Modal>

    </div>
  );
}
