import { database } from "@/lib/firebase";
import { ref, get, push, set, update, runTransaction, query, orderByChild, equalTo } from "firebase/database";
import { Payment } from "@/domain/models/payment";
import { ProjectRequest } from "@/domain/models/request";
import { Project } from "@/domain/models/project";

export class RTDBPaymentRepository {
  
  // Create Payment (Execute Cash Out)
  async createPayment(payment: Omit<Payment, 'id'>, requestCategory: string): Promise<string> {
    const projectId = payment.projectId;
    const requestId = payment.requestId;

    // References
    const projectRef = ref(database, `projects/${projectId}`);
    const requestRef = ref(database, `requests/${projectId}/${requestId}`);
    const paymentsRef = ref(database, `payments/${projectId}`);

    // 1. Validate Request State
    const reqSnap = await get(requestRef);
    if (!reqSnap.exists()) throw new Error("Request not found");
    const request = reqSnap.val() as ProjectRequest;

    if (request.status !== 'APPROVED') {
        throw new Error(`Cannot pay request with status ${request.status}`);
    }


    // 2. Calculate Total Paid So Far
    const existingPayments = await this.getPaymentsByRequest(projectId, requestId);
    const totalPaid = existingPayments.reduce((acc, p) => acc + p.amount, 0);

    if (totalPaid + payment.amount > request.amount) {
        throw new Error(`OVERPAYMENT! Request Amount: ${request.amount}, Paid: ${totalPaid}, New: ${payment.amount}`);
    }

    // 3. Atomically Update RAP (Realized)
    await runTransaction(projectRef, (project: Project | null) => {
        if (!project) return null;
        if (!project.rap || !project.rap[request.category]) return null;

        project.rap[request.category].realized += payment.amount;
        return project;
    });

    // 4. Save Payment Record
    const newPaymentRef = push(paymentsRef);
    const paymentId = newPaymentRef.key!;
    await set(newPaymentRef, { ...payment, id: paymentId });

    // 5. Check if Fully Paid -> Update Request Status to FULFILLED
    // Re-sum including new payment
    const newTotalPaid = totalPaid + payment.amount;
    // Tolerance for floating point diffs if any, but RTDB handles numbers ok.
    if (newTotalPaid >= request.amount) {
        await update(requestRef, { 
            status: 'FULFILLED',
            fulfilledAt: new Date().toISOString(),
            fulfilledBy: payment.paidBy // Trace who finalized it
        });
    }

    return paymentId;
  }

  async getPaymentsByProject(projectId: string): Promise<Payment[]> {
    const paymentsRef = ref(database, `payments/${projectId}`);
    const snapshot = await get(paymentsRef);
    if (!snapshot.exists()) return [];

    const items: Payment[] = [];
    snapshot.forEach((child) => {
        items.push(child.val());
    });
    return items.sort((a, b) => new Date(b.paidAt || '').getTime() - new Date(a.paidAt || '').getTime());
  }

  async getPaymentsByRequest(projectId: string, requestId: string): Promise<Payment[]> {
     // This needs QueryING. For simple RTDB structure without index, we might filter client side if list is small.
     // Better: Index on requestId if dataset large. 
     // For MVP, client filter is safer than complex index setup if user hasn't set rules.
     // BUT, let's try to use basic query.
     // We filtered by ProjectId first (parent node), so list isn't HUGE.
     const allProjectPayments = await this.getPaymentsByProject(projectId);
     return allProjectPayments.filter(p => p.requestId === requestId);
  }
}
