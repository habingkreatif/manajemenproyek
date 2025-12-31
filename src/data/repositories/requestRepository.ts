import { database } from "@/lib/firebase";
import { ref, get, push, set, update, runTransaction, child } from "firebase/database";
import { ProjectRequest, RequestStatus } from "@/domain/models/request";
import { Project } from "@/domain/models/project";

export class RTDBRequestRepository {
  
  // Create a new request (DRAFT or SUBMITTED)
  async createRequest(request: Omit<ProjectRequest, 'id'>): Promise<string> {
    const projectRequestsRef = ref(database, `requests/${request.projectId}`);
    const newRef = push(projectRequestsRef);
    const id = newRef.key!;
    
    await set(newRef, { ...request, id });
    return id;
  }

  // Get Requests for a Project
  async getProjectRequests(projectId: string): Promise<ProjectRequest[]> {
    const requestsRef = ref(database, `requests/${projectId}`);
    const snapshot = await get(requestsRef);
    if (!snapshot.exists()) return [];

    const items: ProjectRequest[] = [];
    snapshot.forEach((child) => {
      items.push(child.val());
    });
    // Sort Newest First
    return items.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }

  // Get ALL Requests (for Main Dashboard)
  async getAllRequests(): Promise<ProjectRequest[]> {
     const requestsRef = ref(database, 'requests');
     const snapshot = await get(requestsRef);
     if (!snapshot.exists()) return [];

     const allRequests: ProjectRequest[] = [];
     snapshot.forEach((projectSnap) => {
         projectSnap.forEach((reqSnap) => {
             allRequests.push(reqSnap.val());
         });
     });
     
     return allRequests.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }

  // APPROVE REQUEST (CRITICAL: ATOMIC TRANSACTION)
  async approveRequest(projectId: string, requestId: string, approverId: string): Promise<void> {
    const projectRef = ref(database, `projects/${projectId}`);
    const requestRef = ref(database, `requests/${projectId}/${requestId}`);
    
    // 1. Get Request Data first
    const reqSnap = await get(requestRef);
    if (!reqSnap.exists()) throw new Error("Request not found");
    const request = reqSnap.val() as ProjectRequest;

    if (request.status !== 'SUBMITTED') {
      throw new Error(`Cannot approve request with status ${request.status}`);
    }

    // 2. Run Atomic Transaction on Project RAP
    await runTransaction(projectRef, (project: Project | null) => {
      if (!project) return null; // Abort if project missing

      const category = request.category;
      if (!project.rap || !project.rap[category]) return null; // Abort if invalid rap

      const stats = project.rap[category];
      const available = stats.planned - stats.committed;

      // RULE: Overbudget Protection
      if (available < request.amount) {
        throw new Error(`OVERBUDGET! Available: ${available}, Requested: ${request.amount}`);
      }

      // Lock Budget
      project.rap[category].committed += request.amount;
      return project;
    });

    // 3. If transaction success, update Status
    await update(requestRef, {
      status: 'APPROVED',
      approvedBy: approverId,
      approvedAt: new Date().toISOString()
    });
  }

  // Reject Request
  async rejectRequest(projectId: string, requestId: string, reason: string): Promise<void> {
    const requestRef = ref(database, `requests/${projectId}/${requestId}`);
    await update(requestRef, {
        status: 'REJECTED',
        rejectionReason: reason
    });
  }

  // Cancel Request (Release Budget if already Approved)
  async cancelRequest(projectId: string, requestId: string): Promise<void> {
    const projectRef = ref(database, `projects/${projectId}`);
    const requestRef = ref(database, `requests/${projectId}/${requestId}`);

    const reqSnap = await get(requestRef);
    const request = reqSnap.val() as ProjectRequest;

    if (request.status === 'APPROVED') {
        // Rollback Committed Budget
        await runTransaction(projectRef, (project: Project | null) => {
            if (!project) return null;
            if (project.rap && project.rap[request.category]) {
                project.rap[request.category].committed -= request.amount;
            }
            return project;
        });
    }

    await update(requestRef, { status: 'CANCELLED' });
  }
}
