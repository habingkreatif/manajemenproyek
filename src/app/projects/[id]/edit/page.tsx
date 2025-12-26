"use client";

import { ProjectForm } from "@/components/projects/ProjectForm";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { Project } from "@/domain/models/project";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function EditProjectPage() {
  const params = useParams();
  const id = params?.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const repo = new RTDBProjectRepository();

  useEffect(() => {
    if (id) {
        repo.getProject(id).then(setProject);
    }
  }, [id]);

  if (!project) {
    return <div className="p-6">Loading project data...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit Project</h1>
        <p className="text-muted-foreground">Update project details.</p>
      </div>
      <ProjectForm initialData={project} isEditing={true} />
    </div>
  );
}
