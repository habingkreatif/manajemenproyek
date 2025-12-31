import { RequestType } from "./request";

export type PaymentStatus = 'PENDING' | 'PAID' | 'CANCELLED';
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'GIRO';

export interface Payment {
  id: string;
  projectId: string;
  
  // Link to Source of Truth (Request)
  requestId: string; 
  requestType: RequestType;
  
  amount: number; // Actual amount paid
  status: PaymentStatus;

  // Audit Trail
  paidBy: string; // Finance UID
  paidAt?: string; // ISO Timestamp, required if status is PAID

  method: PaymentMethod;
  referenceNo?: string; // Bank Ref / Check No
  
  note?: string;
}
