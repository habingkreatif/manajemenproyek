"use client";

import { useEffect, useState } from "react";
import { Project, RapCategoryKey, RapCategoryStats } from "@/domain/models/project";
import { Director } from "@/domain/models/director";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { RTDBDirectorRepository } from "@/data/repositories/directorRepository";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Pencil, Trash2, ArrowLeft, Calendar, MapPin, Users, DollarSign, PieChart, PlusCircle, Wallet, Hammer, Truck, HardHat } from "lucide-react";
import Link from "next/link";
import { ConfirmDialog } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [directors, setDirectors] = useState<Director[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const repo = new RTDBProjectRepository();
  const directorRepo = new RTDBDirectorRepository();

  useEffect(() => {
    if (id) {
       Promise.all([
           repo.getProject(id),
           directorRepo.getDirectors()
       ]).then(([p, d]) => {
           setProject(p);
           setDirectors(d);
       });
    }
  }, [id]);

  if (!project) {
    return <div className="p-10 text-center flex flex-col items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
        <p className="text-muted-foreground">Loading project controller...</p>
    </div>;
  }

  const handleDelete = async () => {
    await repo.deleteProject(id);
    router.push("/projects");
  };

  // Safe Accessors for V2 Data
  const info = project.info || {};
  const rap = project.rap || {};

  // Calculations
  const totalPlanned = Object.values(rap).reduce((acc, curr) => acc + (curr?.planned || 0), 0);
  const totalCommitted = Object.values(rap).reduce((acc, curr) => acc + (curr?.committed || 0), 0);
  const totalRealized = Object.values(rap).reduce((acc, curr) => acc + (curr?.realized || 0), 0);
  
  const grossProfit = (info.contractValue || 0) - totalRealized;
  const projectedProfit = (info.contractValue || 0) - totalPlanned;

  const getCategoryIcon = (key: RapCategoryKey) => {
      switch(key) {
          case 'material': return <Hammer className="h-4 w-4" />;
          case 'labor': return <HardHat className="h-4 w-4" />;
          case 'equipment': return <Truck className="h-4 w-4" />;
          case 'subcon': return <Users className="h-4 w-4" />;
          case 'overhead': return <Wallet className="h-4 w-4" />;
          case 'contingency': return <PieChart className="h-4 w-4" />;
          default: return <DollarSign className="h-4 w-4" />;
      }
  };

  const getCategoryLabel = (key: RapCategoryKey) => {
      return key.charAt(0).toUpperCase() + key.slice(1);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      {/* 1. HEADER & ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
                <div className="flex items-center gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">{info.name}</h1>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                        info.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        info.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200' :
                        'bg-gray-50 text-gray-700 border-gray-200'
                    }`}>
                        {info.status}
                    </span>
                </div>
                <div className="flex items-center gap-4 text-muted-foreground mt-1 text-sm">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {info.location}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {info.startDate || "TBD"} - {info.endDate || "TBD"}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> Mgr: {info.manager || "-"}</span>
                </div>
            </div>
        </div>
        
        <div className="flex gap-2">
            <Link href={`/projects/${id}/edit`}>
                <Button variant="outline">
                    <Pencil className="mr-2 h-4 w-4" /> Edit Config
                </Button>
            </Link>
            <Button variant="destructive" size="icon" onClick={() => setIsDeleteModalOpen(true)}>
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>
      </div>

      {/* 2. HIGH LEVEL METRICS */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-slate-900 text-white border-none shadow-xl">
              <CardContent className="p-6">
                  <div className="text-xs text-slate-400 font-medium mb-1">Contract Value (Omset)</div>
                  <div className="text-2xl font-bold">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(info.contractValue || 0)}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between text-xs">
                       <span className="text-slate-400">Projected Profit</span>
                       <span className={projectedProfit >= 0 ? "text-green-400" : "text-red-400"}>
                           {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(projectedProfit)}
                       </span>
                  </div>
              </CardContent>
          </Card>
          
          <Card>
              <CardContent className="p-6">
                  <div className="text-xs text-muted-foreground font-medium mb-1">Total RAP (Budget Plan)</div>
                  <div className="text-2xl font-bold text-blue-700">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(totalPlanned)}
                  </div>
                  <div className="mt-4 pt-4 border-t flex justify-between text-xs">
                      <span>Consumed (Realized)</span>
                      <span className="font-medium text-foreground">
                          {((totalRealized / totalPlanned) * 100 || 0).toFixed(1)}%
                      </span>
                  </div>
              </CardContent>
          </Card>

          <Card>
              <CardContent className="p-6">
                  <div className="text-xs text-muted-foreground font-medium mb-1">Committed Cost (Locked)</div>
                  <div className="text-2xl font-bold text-orange-600">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(totalCommitted)}
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      Waiting for Payment
                  </div>
              </CardContent>
          </Card>

          <Card>
              <CardContent className="p-6">
                  <div className="text-xs text-muted-foreground font-medium mb-1">Realized Cost (Paid)</div>
                  <div className="text-2xl font-bold text-green-600">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(totalRealized)}
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      Cash Out
                  </div>
              </CardContent>
          </Card>
      </div>

      {/* 3. RAP CONTROL CENTER (Budget is Law) */}
      <div>
          <div className="flex items-center justify-between mb-4">
             <h2 className="text-xl font-bold flex items-center gap-2">
                 <Wallet className="h-5 w-5 text-primary" /> RAP Control Center
             </h2>
             <Link href={`/requests/create?projectId=${project.id}`}>
                 <Button className="gap-2">
                     <PlusCircle className="h-4 w-4" /> New Request
                 </Button>
             </Link>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {(Object.keys(rap) as RapCategoryKey[]).map((key) => {
                  const stats = rap[key];
                  const planned = stats.planned || 0;
                  const committed = stats.committed || 0;
                  const realized = stats.realized || 0;
                  const available = planned - committed;
                  const committedPct = planned > 0 ? (committed / planned) * 100 : 0;
                  const realizedPct = planned > 0 ? (realized / planned) * 100 : 0;

                  return (
                      <Card key={key} className={`border-l-4 ${available < 0 ? "border-l-red-500" : "border-l-blue-500"}`}>
                          <CardHeader className="pb-2">
                              <CardTitle className="text-base flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                      <div className="p-2 bg-muted rounded-md">{getCategoryIcon(key)}</div>
                                      {getCategoryLabel(key)}
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                                      RAP
                                  </span>
                              </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4 pt-2">
                              {/* Planned */}
                              <div className="flex justify-between items-baseline">
                                  <span className="text-xs text-muted-foreground">Planning Limit</span>
                                  <span className="font-bold text-sm">
                                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(planned)}
                                  </span>
                              </div>

                              {/* Progress Bars */}
                              <div className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                      <span className="text-orange-600 font-medium">Committed ({committedPct.toFixed(0)}%)</span>
                                      <span className="text-orange-700">
                                            {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(committed)}
                                      </span>
                                  </div>
                                  <Progress value={committedPct} className="h-2 bg-slate-100" indicatorClassName={committedPct > 100 ? "bg-red-500" : "bg-orange-400"} />
                              </div>

                              <div className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                      <span className="text-green-600 font-medium">Realized ({realizedPct.toFixed(0)}%)</span>
                                      <span className="text-green-700">
                                            {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(realized)}
                                      </span>
                                  </div>
                                  <Progress value={realizedPct} className="h-2 bg-slate-100" indicatorClassName="bg-green-500" />
                              </div>

                              {/* Footer: Available */}
                              <div className="pt-4 border-t mt-2">
                                  <div className="flex justify-between items-center">
                                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Budget Available</span>
                                      <span className={`font-bold text-lg ${available < 0 ? "text-red-600" : "text-blue-700"}`}>
                                           {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(available)}
                                      </span>
                                  </div>
                                  {available < 0 && (
                                      <p className="text-[10px] text-red-500 text-right mt-1 font-bold animate-pulse">OVERBUDGET!</p>
                                  )}
                              </div>
                          </CardContent>
                      </Card>
                  );
              })}
          </div>
      </div>

      <ConfirmDialog 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Project"
        description="Are you sure you want to delete this project? This action cannot be undone."
        variant="destructive"
      />
    </div>
  );
}
