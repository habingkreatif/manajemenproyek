"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Package, AlertTriangle, Search, Filter, ShoppingCart, Truck, Plus, Pencil, Trash2 } from "lucide-react";
// import { MOCK_INVENTORY } from "@/data/inventory"; // Removed mock
import { CentralInventoryItem } from "@/domain/models/inventory";
import { useState, useEffect } from "react";
import { RTDBInventoryRepository } from "@/data/repositories/inventoryRepository";
import Link from "next/link";

export default function WarehousePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [inventory, setInventory] = useState<CentralInventoryItem[]>([]);
  const repo = new RTDBInventoryRepository();

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    const data = await repo.getInventory();
    setInventory(data as any);
  };
  
  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockCount = inventory.filter(i => i.stock <= i.minThreshold).length;
  const totalValue = inventory.reduce((acc, curr) => acc + (curr.stock * curr.avgPrice), 0);
  const activeDeliveries = 0; // Placeholder until we have Orders model

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Warehouse & Supply Chain</h1>
        <Link href="/warehouse/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Add Item
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inventory Value</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
               {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(totalValue)}
            </div>
             <p className="text-xs text-muted-foreground">Current assets on hand</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{lowStockCount}</div>
            <p className="text-xs text-muted-foreground">Items below threshold</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Deliveries</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeDeliveries}</div>
            <p className="text-xs text-muted-foreground">Items on order</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
           <CardTitle>Inventory List</CardTitle>
           <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search inventory..."
                  className="pl-9 w-[250px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
           </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Value (Unit)</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.map((item) => {
                const status = item.stock <= 0 ? "Out of Stock" : item.stock <= item.minThreshold ? "Low Stock" : "In Stock";
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {(() => {
                        const prefixes: Record<string, string> = {
                          "Light Tools": "LT",
                          "Heavy Equipment": "HE",
                          "Vehicles & Transportation Equipment": "VEH",
                          "Personal Protective Equipment": "PPE",
                          "Office Equipment and Supplies": "OES",
                          "Construction Materials": "MAT",
                          "Scrap and Damaged Goods": "SCR"
                        };
                        return (prefixes[item.category] || "MISC") 
                      })()}
                    </TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell className="text-right">{item.stock} {item.unit}</TableCell>
                    <TableCell>Gudang Pusat</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          status === "In Stock"
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                            : status === "Low Stock"
                            ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
                        }`}
                      >
                        {status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(item.avgPrice)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/warehouse/${item.id}`}>
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="icon" onClick={() => {
                            if (confirm("Delete this item?")) {
                                repo.deleteItem(item.id).then(loadInventory);
                            }
                        }}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}


