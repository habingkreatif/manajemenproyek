import { IDirectorRepository } from "@/domain/repositories/interfaces";
import { Director } from "@/domain/models/director";
import { database } from "@/lib/firebase";
import { ref, get, push, set, child, remove, update } from "firebase/database";

export class RTDBDirectorRepository implements IDirectorRepository {
  private dbRef = ref(database, "directors");

  async getDirectors(): Promise<Director[]> {
    const snapshot = await get(this.dbRef);
    if (!snapshot.exists()) return [];

    const items: Director[] = [];
    snapshot.forEach((childSnapshot) => {
      items.push({ ...childSnapshot.val(), id: childSnapshot.key! });
    });
    return items;
  }

  async createDirector(director: Director): Promise<void> {
    if (director.id && !director.id.startsWith("new")) {
       await set(child(this.dbRef, director.id), director);
    } else {
       const newRef = push(this.dbRef);
       await set(newRef, { ...director, id: newRef.key });
    }
  }

  async updateDirector(id: string, director: Partial<Director>): Promise<void> {
    await update(child(this.dbRef, id), director);
  }

  async deleteDirector(id: string): Promise<void> {
    await remove(child(this.dbRef, id));
  }
}
