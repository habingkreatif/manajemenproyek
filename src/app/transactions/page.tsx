"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import { TransactionForm } from "@/components/finance/TransactionForm";
import { RTDBTransactionRepository } from "@/data/repositories/transactionRepository";
import { Transaction } from "@/domain/models/transaction";
import { Plus, Search, Filter, Trash2, ArrowUpRight, ArrowDownRight, Pencil } from "lucide-react";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
  // Delete State
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"All" | "Income" | "Expense">("All");

  const repo = new RTDBTransactionRepository();

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    let result = transactions;

    if (filterType !== "All") {
      result = result.filter(t => t.type === filterType);
    }

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(t => 
        t.description.toLowerCase().includes(lower) || 
        t.category.toLowerCase().includes(lower)
      );
    }

    setFilteredTransactions(result);
  }, [transactions, filterType, searchTerm]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const data = await repo.getTransactions();
      // Sort by date desc
      const sorted = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setTransactions(sorted);
    } catch (e) {
      console.error("Failed to load transactions", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (transaction: Transaction) => {
      setTransactionToDelete(transaction);
  };

  const confirmDelete = async () => {
    if (!transactionToDelete) return;
    try {
        await repo.deleteTransaction(transactionToDelete.id); 
        loadTransactions();
    } catch(e) {
        alert("Failed to delete transaction");
    } finally {
        setTransactionToDelete(null);
    }
  };

  const openAddModal = () => {
      setEditingTransaction(null);
      setIsAddModalOpen(true);
  };

  const openEditModal = (transaction: Transaction) => {
      setEditingTransaction(transaction);
      setIsAddModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-10 lg:px-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">Manage all financial records and cashflow history.</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4 mr-2" /> Add Transaction
        </Button>
      </div>

      <Card>
        <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <CardTitle className="flex items-center gap-2">
                    All Transactions
                    <span className="text-sm font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                        {filteredTransactions.length}
                    </span>
                </CardTitle>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search..."
                            className="pl-8 w-[200px]"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select 
                        className="h-10 px-3 rounded-md border border-input bg-background text-sm"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as any)}
                    >
                        <option value="All">All Types</option>
                        <option value="Income">Income</option>
                        <option value="Expense">Expense</option>
                    </select>
                </div>
            </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-[100px] text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                    </TableRow>
                ) : filteredTransactions.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No transactions found.</TableCell>
                    </TableRow>
                ) : (
                    filteredTransactions.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium whitespace-nowrap">{t.date}</TableCell>
                        <TableCell>{t.description}</TableCell>
                        <TableCell>
                            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
                                {t.category}
                            </span>
                        </TableCell>
                        <TableCell>
                            <div className={`flex items-center gap-1 text-xs font-medium ${t.type === "Income" ? "text-green-600" : "text-red-600"}`}>
                                {t.type === "Income" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                                {t.type}
                            </div>
                        </TableCell>
                        <TableCell className={`text-right font-bold ${t.type === "Income" ? "text-green-600" : "text-red-600"}`}>
                             {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(t.amount)}
                        </TableCell>
                        <TableCell>
                             <div className="flex items-center justify-end gap-2">
                                <Button variant="ghost" size="icon" onClick={() => openEditModal(t)}>
                                    <Pencil className="h-4 w-4 text-muted-foreground hover:text-primary" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(t)}>
                                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-red-500" />
                                </Button>
                             </div>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingTransaction ? "Edit Transaction" : "New Transaction"}
      >
        <TransactionForm 
            initialData={editingTransaction || undefined}
            onSuccess={() => {
                setIsAddModalOpen(false);
                loadTransactions();
            }} 
        />
      </Modal>

      <ConfirmDialog 
        isOpen={!!transactionToDelete}
        onClose={() => setTransactionToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Transaction"
        description={`Are you sure you want to delete "${transactionToDelete?.description}"? This action cannot be undone.`}
        variant="destructive"
      />
    </div>
  );
}
