"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { RTDBTransactionRepository } from "@/data/repositories/transactionRepository";
import { RTDBDirectorRepository } from "@/data/repositories/directorRepository";
import { Project } from "@/domain/models/project";
import { Transaction } from "@/domain/models/transaction";
import { Director } from "@/domain/models/director";
import { ProjectRequest } from "@/domain/models/request";
import { RTDBRequestRepository } from "@/data/repositories/requestRepository";
import { TrendingUp, Users, ArrowUpRight, ArrowDownRight, ArrowRight, Wallet, DollarSign } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';



export default function FinancePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [directors, setDirectors] = useState<Director[]>([]);
  

  const [loading, setLoading] = useState(true);
  const [payables, setPayables] = useState<ProjectRequest[]>([]);

  const projectRepo = new RTDBProjectRepository();
  const transactionRepo = new RTDBTransactionRepository();
  const directorRepo = new RTDBDirectorRepository();
  const requestRepo = new RTDBRequestRepository();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [pData, tData, dData, rData] = await Promise.all([
        projectRepo.getProjects(),
        transactionRepo.getTransactions(),
        directorRepo.getDirectors(),
        requestRepo.getAllRequests()
    ]);
    setProjects(pData);
    setTransactions(tData);
    setDirectors(dData);
    setPayables(rData.filter(r => r.status === 'APPROVED'));
    setLoading(false);
  };

  const loadTransactions = async () => {
      const tData = await transactionRepo.getTransactions();
      setTransactions(tData);
  }

  // --- Financial Calculations ---
  
  // 1. Transaction Stats
  const totalIncome = transactions.filter(t => t.type === "Income").reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "Expense").reduce((acc, t) => acc + t.amount, 0);
  
  // 2. Project Financials
  // Calculate Income, Expense (Tx + Role Fees) per Project
  const projectFinancials = projects.map(project => {
      const projectIncome = transactions
          .filter(t => t.relatedProjectId === project.id && t.type === "Income")
          .reduce((acc, t) => acc + t.amount, 0);
          
      const projectTxExpenses = transactions
          .filter(t => t.relatedProjectId === project.id && t.type === "Expense")
          .reduce((acc, t) => acc + t.amount, 0);

      const roleFees = (project.roles || []).reduce((acc, role) => {
          let fee = 0;
          if (role.feeType === "Fixed") {
              fee = role.feeValue;
          } else {
              fee = (role.feeValue / 100) * project.info.contractValue;
          }
          return acc + fee;
      }, 0);

      const totalProjectExpense = projectTxExpenses + roleFees;
      const profit = projectIncome - totalProjectExpense;

      return {
          ...project,
          projectIncome,
          projectTxExpenses,
          roleFees,
          totalProjectExpense,
          profit
      };
  });

  // Calculate Net Profit across company (General Tx + Project Profit)
  // Note: Unlinked transactions are counted in totalIncome/totalExpense already.
  // We can just use totalIncome - totalExpense (where Expense includes project expenses if recorded as Tx).
  // HOWEVER, Role Fees are "Virtual" expenses until paid out? 
  // For "Net Profit" visual, user likely wants CASHFLOW profit. 
  // But for Project Profit, they want to see Role Fees deducted.
  // Let's stick to Cashflow for the top cards:
  const netProfit = totalIncome - totalExpense;


  // 3. Payroll Estimations
  const totalDirectorBaseSalary = directors.reduce((acc, curr) => acc + (curr.salary || 0), 0);
  
  // Sum of all role fees from all active projects (assuming per month? Or total fee?)
  // The prompt implies "Salary" which is usually monthly. 
  // BUT "Percentage of Project" is usually a one-time fee or distributed.
  // For estimation sake, let's treat "Role Fees" as TOTAL project commitment.
  // To avoid confusion, we will label it "Total Project Role Fees (Committed)".
  const visibleProjects = projects.filter(p => p.info.status === "In Progress" || p.info.status === "Planning");
  const totalActiveRoleFees = visibleProjects.reduce((acc, p) => {
       const pRoles = p.roles || [];
       const pFees = pRoles.reduce((rAcc, role) => {
           let val = role.feeType === "Fixed" ? role.feeValue : (role.feeValue / 100) * p.info.contractValue;
           return rAcc + val;
       }, 0);
       return acc + pFees;
  }, 0);


  // 4. Burn Rate (Last 30 Days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentExpenses = transactions
    .filter(t => t.type === "Expense" && new Date(t.date) >= thirtyDaysAgo)
    .reduce((acc, t) => acc + t.amount, 0);

  // 5. Chart Data
  const chartData = [
    { name: 'Income', amount: totalIncome, fill: '#10b981' }, 
    { name: 'Expense', amount: totalExpense, fill: '#ef4444' }, 
    { name: 'Net Profit', amount: netProfit, fill: netProfit >= 0 ? '#3b82f6' : '#f97316' }, 
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <div>
            <h1 className="text-3xl font-bold tracking-tight">Finance Dashboard</h1>
            <p className="text-muted-foreground">Monitor cashflow, profits, and operational costs.</p>
         </div>
         <div className="flex gap-2">
            <Link href="/transactions">
                <Button variant="outline">
                    View All <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </Link>
         </div>
      </div>

      {/* --- Key Stats Cards --- */}
      <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-5">
        {/* Payables Card (Approved Requests) */}
        <Card className="border-l-4 border-l-blue-600 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payables</CardTitle>
            <Wallet className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(
                payables.reduce((sum, r) => sum + r.amount, 0)
              )}
            </div>
            <p className="text-xs text-muted-foreground">{payables.length} approved requests</p>
            <Link href="/finance/payments">
              <Button variant="outline" size="sm" className="mt-2 w-full">Process Payments</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Burn Rate Card */}
        <Card className="border-l-4 border-l-orange-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Burn Rate (Mo)</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
               {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(recentExpenses)}
            </div>
            <p className="text-xs text-muted-foreground text-orange-500/80 font-medium">Last 30 days spending</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
               {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(totalIncome)}
            </div>
            <p className="text-xs text-muted-foreground">Cumulative realized</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <DollarSign className={`h-4 w-4 ${netProfit >= 0 ? "text-green-500" : "text-red-500"}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
               {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(netProfit)}
            </div>
            <p className="text-xs text-muted-foreground">Cashflow Profit</p>
          </CardContent>
        </Card>

         <Card className="border-l-4 border-l-amber-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payroll Est.</CardTitle>
            <Users className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
               {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(totalDirectorBaseSalary)}
            </div>
            <p className="text-xs text-muted-foreground">Monthly recurrence</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        {/* --- Global Chart --- */}
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Cashflow Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis 
                            stroke="#888888" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false}
                            tickFormatter={(value: any) => `Rp${(Number(value) / 1000000).toFixed(0)}M`} 
                        />
                         <Tooltip 
                            formatter={(value: any) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(Number(value) || 0)}
                            cursor={{fill: 'transparent'}}
                         />
                        <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>

        {/* --- Recent Transactions --- */}
        <Card className="col-span-3">
             <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {transactions.slice(0, 5).map((t) => (
                        <div key={t.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                            <div className="space-y-1">
                                <p className="text-sm font-medium leading-none">{t.description}</p>
                                <p className="text-xs text-muted-foreground">{t.date} • {t.category}</p>
                            </div>
                            <div className={`text-sm font-bold ${t.type === "Income" ? "text-green-600" : "text-red-600"}`}>
                                {t.type === "Income" ? "+" : "-"} 
                                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(t.amount)}
                            </div>
                        </div>
                    ))}
                    {transactions.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No transactions yet.</p>}
                </div>
            </CardContent>
        </Card>
      </div>

     {/* --- Project Financial Health (NEW) --- */}
      <Card>
          <CardHeader>
            <CardTitle>Project Financial Health</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Project</TableHead>
                        <TableHead className="text-right">Budget</TableHead>
                        <TableHead className="text-right">Realized Income</TableHead>
                        <TableHead className="text-right">Project Role Fees (Est.)</TableHead>
                        <TableHead className="text-right">Expenses</TableHead>
                        <TableHead className="text-right">Est. Profit</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {projectFinancials.map((p) => (
                        <TableRow key={p.id}>
                            <TableCell className="font-medium">
                                {p.info.name}
                                <div className="text-xs text-muted-foreground">{p.info.status}</div>
                            </TableCell>
                            <TableCell className="text-right">{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(p.info.contractValue)}</TableCell>
                            <TableCell className="text-right text-green-600 underline decoration-dotted decoration-green-300 underline-offset-4">
                                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(p.projectIncome)}
                            </TableCell>
                             <TableCell className="text-right text-amber-600">
                                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(p.roleFees)}
                            </TableCell>
                            <TableCell className="text-right text-red-600">
                                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(p.projectTxExpenses)}
                            </TableCell>
                             <TableCell className={`text-right font-bold ${p.profit >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(p.profit)}
                            </TableCell>
                        </TableRow>
                    ))}
                    {projectFinancials.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">No projects found.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
          </CardContent>
      </Card>


      {/* --- Payroll Breakdown (UPDATED) --- */}
      <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Total Compensation Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="grid md:grid-cols-2 gap-8">
                <div>
                    <h3 className="font-semibold text-sm mb-2">Director Base Salaries (Recurring)</h3>
                    <Table>
                        <TableBody>
                             {directors.map((director) => (
                                <TableRow key={director.id}>
                                    <TableCell className="py-2">
                                        <div className="font-medium">{director.name}</div>
                                        <div className="text-xs text-muted-foreground">{(director.positions || []).join(", ")}</div>
                                    </TableCell>
                                    <TableCell className="text-right py-2">
                                        <span>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(director.salary || 0)}</span>
                                    </TableCell>
                                </TableRow>
                             ))}
                             <TableRow>
                                 <TableCell className="font-bold">Total Monthly Base</TableCell>
                                 <TableCell className="text-right font-bold">{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(totalDirectorBaseSalary)}</TableCell>
                             </TableRow>
                        </TableBody>
                    </Table>
                </div>
                <div>
                     <h3 className="font-semibold mb-2 text-sm">Active Project Role Fees (Total Committed)</h3>
                     <p className="text-xs text-muted-foreground mb-4">Total value of role-based fees for Planning/In-Progress projects.</p>
                     <div className="text-2xl font-bold text-amber-600">
                        {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(totalActiveRoleFees)}
                     </div>
                     <div className="mt-4">
                        <p className="text-sm font-medium">Top Earners from Projects:</p>
                        <div className="space-y-2 mt-2">
                           {/* Simple ranking logic can go here if needed, or just list summary */}
                           {visibleProjects.flatMap(p => (p.roles || []).map(r => ({...r, projectName: p.info.name, projectBudget: p.info.contractValue}))).slice(0, 5).map((r, i) => {
                               const fee = r.feeType === "Fixed" ? r.feeValue : (r.feeValue / 100) * r.projectBudget;
                               // We need to resolve assignedTo name, but that map is complicated here. 
                               // Let's simplify.
                               const user = directors.find(d => d.id === r.assignedTo);
                               if (!user) return null;
                               return (
                                   <div key={i} className="flex justify-between text-sm border-b pb-1">
                                       <span>{user.name} <span className="text-xs text-muted-foreground">({r.roleName} @ {r.projectName})</span></span>
                                       <span>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(fee)}</span>
                                   </div>
                               );
                           })}
                        </div>
                     </div>
                </div>
             </div>
          </CardContent>
      </Card>



    </div>
  );
}
