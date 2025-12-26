import { IInventoryRepository } from "@/domain/repositories/interfaces";
import { InventoryItem } from "@/domain/models/inventory";
import { database } from "@/lib/firebase";
import { ref, get, update, push, set, child, remove } from "firebase/database";

export class RTDBInventoryRepository implements IInventoryRepository {
  private dbRef = ref(database, "inventory");

  async getInventory(): Promise<InventoryItem[]> {
    const snapshot = await get(this.dbRef);
    if (!snapshot.exists()) return [];

    const items: InventoryItem[] = [];
    snapshot.forEach((childSnapshot) => {
      items.push({ ...childSnapshot.val(), id: childSnapshot.key! });
    });
    return items;
  }

  async getItem(id: string): Promise<InventoryItem | null> {
    const snapshot = await get(child(this.dbRef, id));
    if (!snapshot.exists()) return null;
    return { ...snapshot.val(), id: snapshot.key! };
  }

  async createItem(item: InventoryItem): Promise<void> {
    if (item.id && !item.id.startsWith("new")) {
       await set(child(this.dbRef, item.id), item);
    } else {
       const newRef = push(this.dbRef);
       await set(newRef, { ...item, id: newRef.key });
    }
  }

  async updateItem(id: string, item: Partial<InventoryItem>): Promise<void> {
    await update(child(this.dbRef, id), item);
  }

  async deleteItem(id: string): Promise<void> {
    await remove(child(this.dbRef, id));
  }

  
  // Added helper to seed data if needed
  async addMany(items: InventoryItem[]): Promise<void> {
      for (const item of items) {
          const newRef = push(this.dbRef);
          await set(newRef, { ...item, id: newRef.key });
      }
  }
}
