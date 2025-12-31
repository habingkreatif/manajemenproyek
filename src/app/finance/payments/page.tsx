"use client";

import { useState, useEffect } from "react";
import { ProjectRequest, RequestType } from "@/domain/models/request";
import { Project } from "@/domain/models/project";
import { RTDBRequestRepository } from "@/data/repositories/requestRepository";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { RTDBPaymentRepository } from "@/data/repositories/paymentRepository";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, DollarSign, ArrowUpRight, Wallet, AlertCircle } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/modal"; // We might need a custom PaymentDialog
import { toast } from "sonner";
import Link from "next/link"; // Ensure Link is imported

// Custom Payment Dialog Component
function PaymentDialog({ 
    isOpen, 
    onClose, 
    request, 
    projectName,
    onSuccess 
}: { 
    isOpen: boolean; 
    onClose: () => void; 
    request: ProjectRequest | null; 
    projectName: string;
    onSuccess: () => void;
}) {
    const [amount, setAmount] = useState<number>(0);
    const [method, setMethod] = useState<string>("TRANSFER");
    const [note, setNote] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (request) {
            setAmount(request.amount); // Default to full amount
            setMethod(request.type === 'CASH' ? 'CASH' : 'TRANSFER');
        }
    }, [request]);

    const handleSubmit = async () => {
        if (!request) return;
        if (amount <= 0 || amount > request.amount) {
            toast.error("Invalid amount");
            return;
        }

        setIsSubmitting(true);
        try {
            const paymentRepo = new RTDBPaymentRepository();
            await paymentRepo.createPayment({
                projectId: request.projectId,
                requestId: request.id,
                requestType: request.type,
                amount: amount,
                status: 'PAID',
                paidBy: 'current-user', // TODO: Auth
                paidAt: new Date().toISOString(),
                method: method as any,
                note: note
            }, request.category);

            toast.success("Payment Recorded & RAP Realized!");
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen || !request) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-background w-full max-w-md rounded-lg border shadow-lg p-6 space-y-4 animate-in fade-in zoom-in-95">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-lg font-semibold">Execute Payment</h2>
                        <p className="text-sm text-muted-foreground">Paying for {request.type} Request</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={onClose}>×</Button>
                </div>

                <div className="p-3 bg-muted rounded-md text-sm space-y-1">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Project:</span>
                        <span className="font-medium">{projectName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Note:</span>
                        <span className="font-medium max-w-[200px] truncate">{request.note || "-"}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount Due:</span>
                        <span className="font-bold">{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(request.amount)}</span>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="space-y-2">
                        <Label>Payment Method</Label>
                        <select 
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                        >
                            <option value="CASH">Cash</option>
                            <option value="TRANSFER">Bank Transfer</option>
                            <option value="GIRO">Giro</option>
                        </select>
                    </div>
                    
                    <div className="space-y-2">
                        <Label>Amount to Pay</Label>
                        <Input 
                            type="number" 
                            value={amount} 
                            onChange={(e) => setAmount(Number(e.target.value))} 
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Reference / Note</Label>
                        <Textarea 
                            placeholder="Bank Ref No, Check No, etc." 
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting ? "Processing..." : "Confirm Payment"}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function PayablesPage() {
    const [payables, setPayables] = useState<ProjectRequest[]>([]);
    const [projects, setProjects] = useState<Record<string, Project>>({});
    const [selectedRequest, setSelectedRequest] = useState<ProjectRequest | null>(null);
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);

    const requestRepo = new RTDBRequestRepository();
    const projectRepo = new RTDBProjectRepository();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [allRequests, allProjects] = await Promise.all([
            requestRepo.getAllRequests(),
            projectRepo.getProjects()
        ]);

        // Filter: Status APPROVED (Ready to pay)
        const approved = allRequests.filter(r => r.status === 'APPROVED');
        
        setPayables(approved);
        
        const projMap: Record<string, Project> = {};
        allProjects.forEach(p => projMap[p.id] = p);
        setProjects(projMap);
    };

    const handlePayClick = (req: ProjectRequest) => {
        setSelectedRequest(req);
        setIsPaymentOpen(true);
    };

    return (
        <div className="space-y-6 animate-in fade-in">
             <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Payables (Approved Requests)</h1>
                    <p className="text-muted-foreground">List of approved expenses ready for payment processing.</p>
                </div>
                <Link href="/finance">
                    <Button variant="outline">Back to Dashboard</Button>
                </Link>
            </div>

            <div className="grid gap-4">
                {payables.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                            <CheckCircle2 className="h-12 w-12 mb-4 text-green-500/20" />
                            <p>All clear! No pending payables.</p>
                        </CardContent>
                    </Card>
                ) : (
                    payables.map(req => {
                        const project = projects[req.projectId];
                        return (
                            <Card key={req.id} className="hover:bg-muted/5 transition-colors">
                                <CardContent className="p-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">
                                                {req.type}
                                            </Badge>
                                            <span className="font-semibold text-lg">
                                                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(req.amount)}
                                            </span>
                                        </div>
                                        <div className="text-sm font-medium text-foreground">
                                            {project?.info?.name || "Unknown Project"}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            {req.note || "No description"}
                                        </div>
                                        <div className="text-xs text-muted-foreground flex gap-2">
                                            <span>Requested: {new Date(req.requestedAt).toLocaleDateString()}</span>
                                            <span>•</span>
                                            <span>Approved: {req.approvedAt ? new Date(req.approvedAt).toLocaleDateString() : "-"}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 w-full md:w-auto mt-4 md:mt-0">
                                        <div className="text-right hidden md:block">
                                            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                                                Category
                                            </div>
                                            <Badge variant="secondary">{req.category}</Badge>
                                        </div>
                                        <Button 
                                            className="w-full md:w-auto gap-2 bg-green-600 hover:bg-green-700"
                                            onClick={() => handlePayClick(req)}
                                        >
                                            <Wallet className="h-4 w-4" />
                                            Pay Now
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
                )}
            </div>

            <PaymentDialog 
                isOpen={isPaymentOpen}
                onClose={() => setIsPaymentOpen(false)}
                request={selectedRequest}
                projectName={selectedRequest ? projects[selectedRequest.projectId]?.info?.name : ""}
                onSuccess={loadData}
            />
        </div>
    );
}
