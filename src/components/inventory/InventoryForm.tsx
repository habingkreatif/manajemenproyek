import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
// I don't have Select component yet. User said Shadcn UI based. I should check if I have Select code available? No.
// I'll use standard HTML select with Tailwind styling for now to save complexity, or I can implement Shadcn Select if requested.
// For speed, let's use standard.
import { InventoryItem, ItemStatus } from "@/domain/models/inventory";
import { useRouter } from "next/navigation";
import { RTDBInventoryRepository } from "@/data/repositories/inventoryRepository";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface InventoryFormProps {
  initialData?: Partial<InventoryItem>;
  isEditing?: boolean;
}

export function InventoryForm({ initialData, isEditing = false }: InventoryFormProps) {
  const router = useRouter();
  const repo = new RTDBInventoryRepository();
  const [formData, setFormData] = useState<Partial<InventoryItem>>(
    initialData || {
      name: "",
      category: "",
      stock: 0,
      unit: "pcs",
      minThreshold: 0,
      status: "In Stock",
      location: "Gudang Pusat",
      avgPrice: 0,
      lastUpdated: new Date().toISOString().split("T")[0],
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: ["stock", "minThreshold", "avgPrice"].includes(name) ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        if (isEditing && initialData?.id) {
            await repo.updateItem(initialData.id, formData);
        } else {
            await repo.createItem(formData as InventoryItem);
        }
        router.push("/warehouse");
    } catch (error) {
        console.error("Error saving item:", error);
        alert("Failed to save item.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Item" : "New Inventory Item"}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Item Name</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select Category</option>
                <option value="Light Tools">Light Tools</option>
                <option value="Heavy Equipment">Heavy Equipment</option>
                <option value="Vehicles & Transportation Equipment">Vehicles & Transportation Equipment</option>
                <option value="Personal Protective Equipment">Personal Protective Equipment</option>
                <option value="Office Equipment and Supplies">Office Equipment and Supplies</option>
                <option value="Construction Materials">Construction Materials</option>
                <option value="Scrap and Damaged Goods">Scrap and Damaged Goods</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Quantity (Stock)</Label>
              <Input id="stock" name="stock" type="number" value={formData.stock} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">Unit</Label>
              <Input id="unit" name="unit" value={formData.unit} onChange={handleChange} required />
            </div>
             <div className="space-y-2">
              <Label htmlFor="minThreshold">Min Threshold</Label>
              <Input id="minThreshold" name="minThreshold" type="number" value={formData.minThreshold} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="avgPrice">Average Purchase Price</Label>
              <Input id="avgPrice" name="avgPrice" type="number" value={formData.avgPrice} onChange={handleChange} required />
            </div>
             <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" value={formData.location} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
                <option value="On Order">On Order</option>
              </select>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit">Save Item</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
