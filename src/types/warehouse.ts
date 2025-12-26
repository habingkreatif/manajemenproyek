export type ItemStatus = "In Stock" | "Low Stock" | "Out of Stock" | "On Order";

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  status: ItemStatus;
  location: string;
  lastUpdated: string;
  value: number; // Unit price
}
