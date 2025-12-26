"use client";

import { InventoryForm } from "@/components/inventory/InventoryForm";

export default function NewInventoryPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Add New Item</h1>
      </div>
      <InventoryForm />
    </div>
  );
}
