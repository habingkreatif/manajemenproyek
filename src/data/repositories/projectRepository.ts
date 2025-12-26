import { IProjectRepository } from "@/domain/repositories/interfaces";
import { Project } from "@/domain/models/project";
import { database } from "@/lib/firebase";
import { ref, get, set, remove, update, push, child } from "firebase/database";

export class RTDBProjectRepository implements IProjectRepository {
  private dbRef = ref(database, "projects");

  async getProjects(): Promise<Project[]> {
    const snapshot = await get(this.dbRef);
    if (!snapshot.exists()) return [];
    
    const projects: Project[] = [];
    snapshot.forEach((childSnapshot) => {
      projects.push({ ...childSnapshot.val(), id: childSnapshot.key! });
    });
    return projects;
  }

  async getProject(id: string): Promise<Project | null> {
    const snapshot = await get(child(this.dbRef, id));
    if (!snapshot.exists()) return null;
    return { ...snapshot.val(), id: snapshot.key! };
  }

  async createProject(project: Project): Promise<void> {
    // If project has an ID (e.g. custom ID), use it. Otherwise, push returns a new ref with auto ID.
    // For specific ID requirements, we might want to use set.
    // Here we assume if ID is "new" or empty, we generate one. 
    // But the interface expects a Project which has an ID.
    // Let's assume the ID passed in the project object is what we want to use,
    // or if we want auto-ID, we should handle that logic. 
    // Given the previous mock data used strings like "PROJ-001", we might want to keep that or use push().
    // For simplicity in this demo, let's use the ID provided in the object if valid, else push.
    
    if (project.id && !project.id.startsWith("new")) { // Hacky check for "new" placeholder
       await set(child(this.dbRef, project.id), project);
    } else {
       const newRef = push(this.dbRef);
       await set(newRef, { ...project, id: newRef.key });
    }
  }

  async updateProject(id: string, project: Partial<Project>): Promise<void> {
    await update(child(this.dbRef, id), project);
  }

  async deleteProject(id: string): Promise<void> {
    await remove(child(this.dbRef, id));
  }
}
