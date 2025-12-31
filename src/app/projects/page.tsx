"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Filter, Eye, Pencil, Trash2 } from "lucide-react";
import { Project, RapCategoryKey } from "@/domain/models/project";
import Link from "next/link";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { ConfirmDialog } from "@/components/ui/modal";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const repo = new RTDBProjectRepository();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    const data = await repo.getProjects();
    setProjects(data);
  }

  // Helper to safely access info (handles potential old data structure mixed in DB)
  const getInfo = (p: any) => p.info || p; 

  const filteredProjects = projects.filter((project) =>
    (getInfo(project).name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if(!id) return;
    await repo.deleteProject(id);
    loadProjects();
    setProjectToDelete(null);
  };

  const calculateRapProgress = (project: Project) => {
      if (!project.rap) return 0;
      let totalPlanned = 0;
      let totalRealized = 0;
      
      (Object.keys(project.rap) as RapCategoryKey[]).forEach(key => {
          totalPlanned += project.rap[key]?.planned || 0;
          totalRealized += project.rap[key]?.realized || 0;
      });

      if (totalPlanned === 0) return 0;
      return Math.min(100, Math.round((totalRealized / totalPlanned) * 100));
  };
  
  const getRapTotal = (project: Project) => {
       if (!project.rap) return 0;
       return Object.values(project.rap).reduce((acc, curr) => acc + (curr.planned || 0), 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">
            Manage your construction projects here.
          </p>
        </div>
        <Link href="/projects/new">
            <Button className="gap-2">
            <Plus className="h-4 w-4" /> New Project
            </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((project) => {
          const info = getInfo(project);
          const rapProgress = calculateRapProgress(project);
          const rapTotal = getRapTotal(project);
          
          return (
          <Card key={project.id} className="flex flex-col hover:shadow-lg transition-shadow border-t-4 border-t-primary/20">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
               <div>
                  <CardTitle className="text-lg font-semibold line-clamp-1" title={info.name}>
                    {info.name}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">{info.location}</p>
               </div>
               <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    info.status === "Completed"
                      ? "bg-green-100 text-green-800"
                      : info.status === "In Progress"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {info.status || "Planning"}
                </span>
            </CardHeader>
            <CardContent className="flex-1 space-y-4 pt-2">
                 <div className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>RAP Realization (Cost)</span>
                        <span>{rapProgress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${rapProgress}%` }} />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                        <p className="text-xs text-muted-foreground">Contract Value</p>
                        <p className="font-medium text-green-600">
                            {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(info.contractValue || info.budget || 0)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">RAP Budget</p>
                        <p className="font-medium text-blue-600">
                             {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(rapTotal)}
                        </p>
                    </div>
                 </div>
                 <div className="text-xs text-muted-foreground">
                    Manager: <span className="font-medium text-foreground">{info.manager || "-"}</span>
                 </div>
            </CardContent>
            
            <div className="p-4 pt-0 mt-auto flex justify-end gap-2 border-t bg-muted/10">
               <Link href={`/projects/${project.id}`}>
                <Button variant="ghost" size="sm" className="h-8">
                    <Eye className="h-4 w-4 mr-1" /> View
                </Button>
               </Link>
               <Link href={`/projects/${project.id}/edit`}>
                <Button variant="ghost" size="sm" className="h-8">
                    <Pencil className="h-4 w-4 mr-1" /> Edit
                </Button>
               </Link>
               <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 text-red-500 hover:text-red-700 hover:bg-red-100"
                onClick={() => setProjectToDelete(project.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        )})}
        
        {filteredProjects.length === 0 && (
            <div className="col-span-full border border-dashed rounded-lg p-12 text-center text-muted-foreground">
                <p>No projects found matching your search.</p>
                <Link href="/projects/new" className="mt-4 inline-block">
                    <Button variant="outline">Create New Project</Button>
                </Link>
            </div>
        )}
      </div>

       <ConfirmDialog 
         isOpen={!!projectToDelete}
         onClose={() => setProjectToDelete(null)}
         onConfirm={() => projectToDelete && handleDelete(projectToDelete)}
         title="Delete Project?"
         description="This action cannot be undone. Checks related data before deleting."
         variant="destructive"
       />
    </div>
  );
}
