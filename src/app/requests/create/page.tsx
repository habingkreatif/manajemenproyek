"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Project, RapCategoryKey } from "@/domain/models/project";
import { RequestType, RequestStatus } from "@/domain/models/request";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { RTDBRequestRepository } from "@/data/repositories/requestRepository";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Calculator, AlertTriangle, CheckCircle, Wallet } from "lucide-react";
import { toast } from "sonner"; // Assuming sonner, replace with alert if needed

export default function CreateRequestPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const projectIdParam = searchParams?.get("projectId");

    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string>(projectIdParam || "");
    const [project, setProject] = useState<Project | null>(null);

    // Form State
    const [type, setType] = useState<RequestType>("MATERIAL");
    const [category, setCategory] = useState<RapCategoryKey>("material");
    const [amount, setAmount] = useState<number>(0);
    const [note, setNote] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Dynamic Fields
    // Material
    const [matItemName, setMatItemName] = useState("");
    const [matQty, setMatQty] = useState(0);
    const [matUnit, setMatUnit] = useState("");
    const [matSource, setMatSource] = useState("DIRECT_PURCHASE");
    // Labor
    const [labWorkers, setLabWorkers] = useState(1);
    const [labDays, setLabDays] = useState(1);
    const [labRate, setLabRate] = useState(0);
    // Cash
    const [cashMethod, setCashMethod] = useState("CASH");

    const projectRepo = new RTDBProjectRepository();
    const requestRepo = new RTDBRequestRepository();

    useEffect(() => {
        loadProjects();
    }, []);

    useEffect(() => {
        if (selectedProjectId) {
            loadProjectDetails(selectedProjectId);
        }
    }, [selectedProjectId]);

    // Auto-calculate Labor Amount
    useEffect(() => {
        if (type === "LABOR") {
            setAmount(labWorkers * labDays * labRate);
        }
    }, [labWorkers, labDays, labRate, type]);

    const loadProjects = async () => {
        const data = await projectRepo.getProjects();
        setProjects(data);
    };

    const loadProjectDetails = async (id: string) => {
        const data = await projectRepo.getProject(id);
        setProject(data);
    };

    // RAP Calculation
    const getRapStats = () => {
        if (!project || !project.rap) return null;
        return project.rap[category];
    };

    const rapStats = getRapStats();
    const availableBudget = rapStats ? rapStats.planned - rapStats.committed : 0;
    const isOverbudget = amount > availableBudget;

    const handleSubmit = async () => {
        if (!selectedProjectId) {
            alert("Please select a project");
            return;
        }
        if (amount <= 0) {
            alert("Amount must be greater than 0");
            return;
        }
        // STRICT CHECK: Budget is Law (Client-side pre-check, repo also checks)
        if (isOverbudget) {
            alert(`Cannot submit. Request exceeds available budget by ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(amount - availableBudget)}`);
            return;
        }

        setIsSubmitting(true);
        try {
            const baseRequest = {
                projectId: selectedProjectId,
                type,
                category,
                amount,
                status: "SUBMITTED" as RequestStatus,
                requestedBy: "Current User", // Replace with Auth Link
                requestedAt: new Date().toISOString(),
                note
            };

            let fullRequest: any = { ...baseRequest };

            if (type === "MATERIAL") {
               fullRequest = {
                   ...fullRequest,
                   itemName: matItemName,
                   qty: matQty,
                   unit: matUnit,
                   source: matSource,
                   itemId: "manual" // Placeholder
               };
            } else if (type === "LABOR") {
                fullRequest = {
                    ...fullRequest,
                    workers: labWorkers,
                    workDays: labDays,
                    ratePerDay: labRate,
                    description: note
                };
            } else if (type === "CASH") {
                fullRequest = {
                    ...fullRequest,
                    purpose: note,
                    method: cashMethod
                };
            }

            await requestRepo.createRequest(fullRequest);
            toast.success("Request Submitted Successfully!");
            router.push("/requests");
        } catch (error: any) {
            console.error(error);
            alert("Error submitting request: " + error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in py-6">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Create Request</h1>
                    <p className="text-muted-foreground">Submit a new expense or material request.</p>
                </div>
            </div>

            <div className="grid gap-6">
                {/* 1. Project & Type Selection */}
                <Card>
                    <CardHeader>
                         <CardTitle className="text-base">Basic Information</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>Project</Label>
                            <select 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={selectedProjectId} 
                                onChange={(e) => setSelectedProjectId(e.target.value)} 
                                disabled={!!projectIdParam}
                            >
                                <option value="" disabled>Select Project</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.info?.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                             <Label>Request Type</Label>
                             <div className="flex p-1 bg-muted rounded-lg">
                                 {(['MATERIAL', 'CASH', 'LABOR'] as RequestType[]).map((t) => (
                                     <button
                                         key={t}
                                         onClick={() => setType(t)}
                                         className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-all ${
                                             type === t ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"
                                         }`}
                                     >
                                         {t}
                                     </button>
                                 ))}
                             </div>
                        </div>
                    </CardContent>
                </Card>

                {/* 2. RAP Budget Check & Amount */}
                <Card className={isOverbudget ? "border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]" : "border-blue-500/30"}>
                     <CardHeader className="pb-2">
                         <CardTitle className="text-base flex items-center gap-2">
                             <Wallet className="h-4 w-4 text-blue-600" />
                             Budget Control (RAP)
                         </CardTitle>
                         <CardDescription>Select category to check available budget.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                             <Label>RAP Category</Label>
                             <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={category} 
                                onChange={(e) => setCategory(e.target.value as RapCategoryKey)}
                             >
                                <option value="material">Material</option>
                                <option value="labor">Labor</option>
                                <option value="equipment">Equipment</option>
                                <option value="subcon">Subcon</option>
                                <option value="overhead">Overhead</option>
                                <option value="contingency">Contingency</option>
                            </select>
                        </div>

                         {project ? (
                             <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4 border grid grid-cols-3 gap-4 text-center">
                                 <div>
                                     <div className="text-xs text-muted-foreground uppercase tracking-wider">Planned</div>
                                     <div className="font-semibold text-sm">
                                         {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(rapStats?.planned || 0)}
                                     </div>
                                 </div>
                                 <div>
                                     <div className="text-xs text-muted-foreground uppercase tracking-wider">Committed</div>
                                     <div className="font-semibold text-sm text-orange-600">
                                         {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(rapStats?.committed || 0)}
                                     </div>
                                 </div>
                                 <div>
                                     <div className="text-xs text-muted-foreground uppercase tracking-wider">Available</div>
                                     <div className={`font-bold text-lg ${availableBudget < 0 ? "text-red-600" : "text-green-600"}`}>
                                         {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(availableBudget)}
                                     </div>
                                 </div>
                             </div>
                         ) : (
                             <div className="text-sm text-muted-foreground italic text-center p-4">Select a project to see budget.</div>
                         )}

                         <div className="space-y-2">
                             <Label className="flex justify-between">
                                 <span>Estimated Amount (IDR)</span>
                                 {isOverbudget && <span className="text-xs text-red-600 font-bold flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Exceeds Budget</span>}
                             </Label>
                             <div className="relative">
                                 <span className="absolute left-3 top-2.5 text-sm font-semibold text-muted-foreground">Rp</span>
                                 <Input 
                                    className={`pl-10 text-lg font-bold ${isOverbudget ? "text-red-600 border-red-500 focus-visible:ring-red-500" : ""}`}
                                    type="number" 
                                    value={amount} 
                                    onChange={(e) => setAmount(Number(e.target.value))}
                                    // Disable manual edit if type is Labor (calculated)
                                    readOnly={type === "LABOR"}
                                 />
                             </div>
                             {type === "LABOR" && <p className="text-xs text-muted-foreground">Calculated: Workers * Days * Rate</p>}
                         </div>
                    </CardContent>
                </Card>

                {/* 3. Type Specific Details */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Request Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {type === "MATERIAL" && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                     <div className="space-y-2">
                                         <Label>Item Name</Label>
                                         <Input placeholder="e.g. Semen Tiga Roda" value={matItemName} onChange={(e) => setMatItemName(e.target.value)} />
                                     </div>
                                     <div className="space-y-2">
                                         <Label>Source</Label>
                                         <select 
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            value={matSource} 
                                            onChange={(e) => setMatSource(e.target.value)}
                                         >
                                            <option value="DIRECT_PURCHASE">Direct Purchase (Toko Bangunan)</option>
                                            <option value="CENTRAL_WAREHOUSE">Central Warehouse</option>
                                        </select>
                                     </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                     <div className="space-y-2">
                                         <Label>Quantity</Label>
                                         <Input type="number" value={matQty} onChange={(e) => setMatQty(Number(e.target.value))} />
                                     </div>
                                     <div className="space-y-2">
                                         <Label>Unit</Label>
                                         <Input placeholder="e.g. Sak, M3" value={matUnit} onChange={(e) => setMatUnit(e.target.value)} />
                                     </div>
                                </div>
                            </>
                        )}
                        
                        {type === "LABOR" && (
                            <div className="grid grid-cols-3 gap-4">
                                 <div className="space-y-2">
                                     <Label>Workers</Label>
                                     <Input type="number" min="1" value={labWorkers} onChange={(e) => setLabWorkers(Number(e.target.value))} />
                                 </div>
                                 <div className="space-y-2">
                                     <Label>Days</Label>
                                     <Input type="number" min="1" value={labDays} onChange={(e) => setLabDays(Number(e.target.value))} />
                                 </div>
                                 <div className="space-y-2">
                                     <Label>Rate (IDR/Day)</Label>
                                     <Input type="number" value={labRate} onChange={(e) => setLabRate(Number(e.target.value))} />
                                 </div>
                            </div>
                        )}

                        {type === "CASH" && (
                            <div className="space-y-2">
                                <Label>Payment Method</Label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={cashMethod} 
                                    onChange={(e) => setCashMethod(e.target.value)}
                                >
                                    <option value="CASH">Cash (Petty Cash)</option>
                                    <option value="TRANSFER">Bank Transfer</option>
                                </select>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label>Note / Description</Label>
                            <Textarea 
                                placeholder="Details about this request..." 
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button 
                        onClick={handleSubmit} 
                        disabled={isSubmitting || isOverbudget}
                        className={isOverbudget ? "bg-red-500 hover:bg-red-600" : ""}
                    >
                        {isSubmitting ? "Submitting..." : (isOverbudget ? "Overbudget" : "Submit Request")}
                    </Button>
                </div>
            </div>
        </div>
    );
}
