export type ItemStatus = "In Stock" | "Low Stock" | "Out of Stock" | "On Order";

// 1. Gudang Pusat (Aset)
export interface CentralInventoryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  
  stock: number; // Fisik ada di gudang pusat
  minThreshold: number;
  
  avgPrice: number; // Harga rata-rata beli
  lastUpdated: string;
}

// For UI compatibility
export interface InventoryItem extends CentralInventoryItem {
  quantity: number; // Mapping for stock
  value: number;    // Mapping for avgPrice
  location: string;
  status: ItemStatus;
}

// 2. Gudang Proyek (Site Inventory) - Tanggung Jawab Cost
export interface ProjectInventoryItem {
  itemId: string; // Ref ke Central Item ID (jika ada) atau generated ID
  name: string;
  category: string;
  unit: string;
  
  stock: number; // Fisik di lapangan
  
  // Audit Trail
  totalReceived: number; // Akumulasi barang masuk
  totalUsed: number;     // Akumulasi barang terpakai (Opname)
  
  sourceType: 'CENTRAL_TRANSFER' | 'DIRECT_PURCHASE'; 
  lastRequestId?: string; // Tracking request terakhir yang supply item ini
  
  lastUpdated: string;
}

// 3. Log Mutasi (Transaction)
export interface InventoryTransaction {
  id: string;
  date: string;
  type: 'IN_CENTRAL' | 'OUT_TRANSFER' | 'IN_PROJECT_TRANSFER' | 'IN_PROJECT_DIRECT' | 'OUT_PROJECT_USAGE';
  
  itemId: string;
  qty: number;
  
  projectId?: string; // Required if project related
  requestId?: string; // Required for auditing
  
  note?: string;
}
