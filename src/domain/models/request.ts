import { RapCategoryKey } from "./project";

export type RequestType = 'MATERIAL' | 'CASH' | 'LABOR';

export type RequestStatus = 
  | 'DRAFT' 
  | 'SUBMITTED' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'CANCELLED' 
  | 'FULFILLED';

export interface BaseRequest {
  id: string;
  projectId: string;
  type: RequestType;
  
  category: RapCategoryKey;
  amount: number;

  status: RequestStatus;

  requestedBy: string;
  requestedAt: string;

  approvedBy?: string;
  approvedAt?: string;

  fulfilledBy?: string;
  fulfilledAt?: string;

  note?: string;
  rejectionReason?: string;
}

export interface MaterialRequest extends BaseRequest {
  type: 'MATERIAL';
  
  itemId: string; // Ref to Central Inventory or placeholder
  itemName: string;
  qty: number;
  unit: string;
  
  source: 'CENTRAL_WAREHOUSE' | 'DIRECT_PURCHASE';
}

export interface CashRequest extends BaseRequest {
  type: 'CASH';
  
  purpose: string;
  method: 'CASH' | 'TRANSFER';
  bankDetails?: string;
}

export interface LaborRequest extends BaseRequest {
  type: 'LABOR';
  
  workers: number;
  workDays: number;
  ratePerDay: number;
  description: string;
}

export type ProjectRequest = MaterialRequest | CashRequest | LaborRequest;
