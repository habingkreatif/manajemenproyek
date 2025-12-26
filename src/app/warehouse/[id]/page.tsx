"use client";

import { useEffect, useState } from "react";
import { InventoryForm } from "@/components/inventory/InventoryForm";
import { InventoryItem } from "@/domain/models/inventory";
import { RTDBInventoryRepository } from "@/data/repositories/inventoryRepository";
import { useParams } from "next/navigation";

export default function EditInventoryPage() {
  const params = useParams();
  const id = params?.id as string;
  const [item, setItem] = useState<InventoryItem | null>(null);
  const repo = new RTDBInventoryRepository();

  useEffect(() => {
    if (id) {
       repo.getItem(id).then(setItem);
    }
  }, [id]);

  if (!item) {
    return <div className="p-6">Loading item data...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Edit Item: {item.name}</h1>
      </div>
      <InventoryForm initialData={item} isEditing={true} />
    </div>
  );
}
