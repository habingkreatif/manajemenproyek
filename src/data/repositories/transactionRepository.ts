import { ITransactionRepository } from "@/domain/repositories/interfaces";
import { Transaction } from "@/domain/models/transaction";
import { database } from "@/lib/firebase";
import { ref, get, push, set, child, remove, update } from "firebase/database";

export class RTDBTransactionRepository implements ITransactionRepository {
  private dbRef = ref(database, "transactions");

  async getTransactions(): Promise<Transaction[]> {
    const snapshot = await get(this.dbRef);
    if (!snapshot.exists()) return [];

    const items: Transaction[] = [];
    snapshot.forEach((childSnapshot) => {
      items.push({ ...childSnapshot.val(), id: childSnapshot.key! });
    });
    return items.reverse(); // Newest first
  }

  async createTransaction(transaction: Transaction): Promise<void> {
     const newRef = push(this.dbRef);
     await set(newRef, { ...transaction, id: newRef.key });
  }

  async updateTransaction(id: string, transaction: Partial<Transaction>): Promise<void> {
    await update(child(this.dbRef, id), transaction);
  }

  async deleteTransaction(id: string): Promise<void> {
    await remove(child(this.dbRef, id));
  }

  async getStats(): Promise<{ income: number; expense: number; netProfit: number }> {
    const transactions = await this.getTransactions();
    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === "Income") income += t.amount;
        else if (t.type === "Expense") expense += t.amount;
    });

    return { income, expense, netProfit: income - expense };
  }
}
