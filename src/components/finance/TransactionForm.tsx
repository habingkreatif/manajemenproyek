"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpCircle, ArrowDownCircle, Calendar, Tag, FileText, Banknote } from "lucide-react";
import { cn } from "@/lib/utils";

import { Transaction, TransactionCategory, TransactionType } from "@/domain/models/transaction";
import { RTDBTransactionRepository } from "@/data/repositories/transactionRepository";

interface TransactionFormProps {
  onSuccess?: () => void;
  initialData?: Transaction;
}

export function TransactionForm({ onSuccess, initialData }: TransactionFormProps) {
  const repo = new RTDBTransactionRepository();
  const [loading, setLoading] = useState(false);
  
  // Initialize type based on initialData or default to Expense
  const [formData, setFormData] = useState<Partial<Transaction>>(initialData || {
    date: new Date().toISOString().split("T")[0],
    type: "Expense",
    category: "Operational",
    amount: 0,
    description: "",
    status: "Completed"
  });

  const isIncome = formData.type === "Income";
  const activeColor = isIncome ? "text-emerald-600" : "text-rose-600";
  const activeBg = isIncome ? "bg-emerald-50" : "bg-rose-50";
  const activeBorder = isIncome ? "border-emerald-200" : "border-rose-200";
  const activeRing = isIncome ? "focus-visible:ring-emerald-500" : "focus-visible:ring-rose-500";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "amount" ? Number(value) : value,
    }));
  };

  const handleTypeChange = (type: "Income" | "Expense") => {
      setFormData(prev => ({ ...prev, type }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData && initialData.id) {
          await repo.updateTransaction(initialData.id, formData);
      } else {
          await repo.createTransaction(formData as Transaction);
      }
      
      // Only reset if adding new, or just close. If editing, we usually close via onSuccess.
      if (!initialData) {
        setFormData({
            date: new Date().toISOString().split("T")[0],
            type: "Expense", // Reset to default or keep last used? Default is safer.
            category: "Operational",
            amount: 0,
            description: "",
            status: "Completed"
        });
      }
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Failed to save transaction", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-none shadow-none">
       {/* Custom Header with Type Toggle */}
      <div className="flex gap-4 p-1 bg-muted/50 rounded-lg mb-6 mx-1">
          <button
            type="button"
            onClick={() => handleTypeChange("Income")}
            className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md transition-all",
                formData.type === "Income" 
                    ? "bg-white text-emerald-600 shadow-sm ring-1 ring-emerald-100" 
                    : "text-muted-foreground hover:bg-white/50"
            )}
          >
              <ArrowUpCircle className="h-4 w-4" />
              Income
          </button>
          <button
             type="button"
             onClick={() => handleTypeChange("Expense")}
             className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md transition-all",
                formData.type === "Expense" 
                    ? "bg-white text-rose-600 shadow-sm ring-1 ring-rose-100" 
                    : "text-muted-foreground hover:bg-white/50"
            )}
          >
              <ArrowDownCircle className="h-4 w-4" />
              Expense
          </button>
      </div>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6 pt-0">
            {/* Amount Section - Prominent */}
            <div className="space-y-2">
                 <Label htmlFor="amount" className={cn("text-xs uppercase tracking-wider font-semibold", activeColor)}>
                    Amount (IDR)
                 </Label>
                 <div className="relative">
                    <Banknote className={cn("absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5", activeColor)} />
                    <Input
                        id="amount"
                        name="amount"
                        type="number"
                        className={cn("pl-10 h-14 text-2xl font-bold md:text-3xl", activeRing)}
                        placeholder="0"
                        value={formData.amount || ""}
                        onChange={handleChange}
                        required
                        autoFocus
                    />
                 </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Date */}
                <div className="space-y-2">
                    <Label htmlFor="date" className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" /> Date
                    </Label>
                    <Input
                        id="date"
                        name="date"
                        type="date"
                        className="h-10"
                        value={formData.date}
                        onChange={handleChange}
                        required
                    />
                </div>
                
                {/* Category */}
                 <div className="space-y-2">
                    <Label htmlFor="category" className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Tag className="h-3 w-3" /> Category
                    </Label>
                    <div className="relative">
                         <select
                            id="category"
                            name="category"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={formData.category}
                            onChange={handleChange as any}
                        >
                            <option value="Operational">Operational</option>
                            <option value="Salary">Salary</option>
                            <option value="Material">Material</option>
                            <option value="Equipment">Equipment</option>
                            <option value="Project Payment">Project Payment</option>
                            <option value="Indebtedness">Indebtedness</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Description */}
             <div className="space-y-2">
                <Label htmlFor="description" className="flex items-center gap-2 text-xs text-muted-foreground">
                   <FileText className="h-3 w-3" /> Description
                </Label>
                <Input
                    id="description"
                    name="description"
                    className="h-10"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="e.g. Pembelian Semen 50 Sak"
                    required
                />
            </div>
        </CardContent>

        <CardFooter className="pt-2">
          <Button 
            type="submit" 
            className={cn("w-full h-11 text-base font-semibold transition-all hover:opacity-90", isIncome ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700")} 
            disabled={loading}
          >
            {loading ? "Saving..." : (initialData ? "Save Changes" : "Create Transaction")}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
