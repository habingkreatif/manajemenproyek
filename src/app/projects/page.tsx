"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Filter, MoreHorizontal, Pencil, Trash2, Eye } from "lucide-react";
// import { MOCK_PROJECTS } from "@/data/projects"; // Removed mock
import { Project } from "@/domain/models/project";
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

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    await repo.deleteProject(id);
    loadProjects();
    setProjectToDelete(null);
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
        {filteredProjects.map((project) => (
          <Card key={project.id} className="flex flex-col hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
               <div>
                  <CardTitle className="text-lg font-semibold line-clamp-1" title={project.name}>
                    {project.name}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">{project.location}</p>
               </div>
               <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    project.status === "Completed"
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                      : project.status === "In Progress"
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                      : project.status === "Planning"
                      ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
                      : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                  }`}
                >
                  {project.status}
                </span>
            </CardHeader>
            <CardContent className="flex-1 space-y-4 pt-2">
                 <div className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${project.progress}%` }} />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                        <p className="text-xs text-muted-foreground">Budget</p>
                        <p className="font-medium">{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(project.budget)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Manager</p>
                        <p className="font-medium truncate">{project.manager || "-"}</p>
                    </div>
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
        ))}
        {filteredProjects.length === 0 && (
            <div className="col-span-full border border-dashed rounded-lg p-12 text-center text-muted-foreground">
                <p>No projects found matching your search.</p>
                <Link href="/projects/new" className="mt-4 inline-block">
                    <Button variant="outline">Create New Project</Button>
                </Link>
            </div>
        )}
      </div>


    </div>
  );
}
