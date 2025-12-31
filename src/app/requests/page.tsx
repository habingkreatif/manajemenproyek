"use client";

import { useState, useEffect } from "react";
import { ProjectRequest, RequestStatus, RequestType } from "@/domain/models/request";
import { Project } from "@/domain/models/project";
import { RTDBRequestRepository } from "@/data/repositories/requestRepository";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/modal";
import { toast } from "sonner"; // Assuming sonner is installed, if not will use alert or simple UI

export default function RequestsPage() {
    const [requests, setRequests] = useState<ProjectRequest[]>([]);
    const [projects, setProjects] = useState<Record<string, Project>>({});
    const [filteredRequests, setFilteredRequests] = useState<ProjectRequest[]>([]);
    
    // Filters
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [typeFilter, setTypeFilter] = useState<string>("ALL");

    // Actions
    const [selectedRequest, setSelectedRequest] = useState<ProjectRequest | null>(null);
    const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
    const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);

    const requestRepo = new RTDBRequestRepository();
    const projectRepo = new RTDBProjectRepository();

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        filterData();
    }, [requests, searchQuery, statusFilter, typeFilter]);

    const loadData = async () => {
        const [reqs, projs] = await Promise.all([
            requestRepo.getAllRequests(),
            projectRepo.getProjects()
        ]);
        
        const projMap: Record<string, Project> = {};
        projs.forEach(p => projMap[p.id] = p);
        
        setRequests(reqs);
        setProjects(projMap);
    };

    const filterData = () => {
        let res = requests;

        if (statusFilter !== "ALL") {
            res = res.filter(r => r.status === statusFilter);
        }

        if (typeFilter !== "ALL") {
            res = res.filter(r => r.type === typeFilter);
        }

        if (searchQuery) {
            const lower = searchQuery.toLowerCase();
            res = res.filter(r => 
                (projects[r.projectId]?.info?.name || "").toLowerCase().includes(lower) ||
                (r.amount.toString().includes(lower)) ||
                (r.note || "").toLowerCase().includes(lower)
            );
        }

        setFilteredRequests(res);
    };

    const handleApprove = async () => {
        if (!selectedRequest) return;
        try {
            await requestRepo.approveRequest(selectedRequest.projectId, selectedRequest.id, "current-user-id"); // In real app, get user ID
            toast.success("Request Approved Successfully!");
            loadData();
        } catch (error: any) {
            toast.error(error.message || "Failed to approve request");
            alert(error.message); // Fallback
        }
        setIsApproveDialogOpen(false);
    };

    const handleReject = async () => {
        if (!selectedRequest) return;
        try {
             await requestRepo.rejectRequest(selectedRequest.projectId, selectedRequest.id, "Rejected by Admin");
             toast.success("Request Rejected");
             loadData();
        } catch (error: any) {
            toast.error(error.message);
        }
        setIsRejectDialogOpen(false);
    };

    const getStatusBadge = (status: RequestStatus) => {
        switch (status) {
            case 'APPROVED': return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle2 className="w-3 h-3 mr-1"/> Approved</Badge>;
            case 'REJECTED': return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1"/> Rejected</Badge>;
            case 'SUBMITTED': return <Badge className="bg-blue-500 hover:bg-blue-600"><Clock className="w-3 h-3 mr-1"/> Pending</Badge>;
            case 'FULFILLED': return <Badge className="bg-purple-500 hover:bg-purple-600">Fulfilled</Badge>;
            case 'CANCELLED': return <Badge variant="outline" className="text-muted-foreground">Cancelled</Badge>;
            default: return <Badge variant="secondary">Draft</Badge>;
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Request Control</h1>
                    <p className="text-muted-foreground">Manage all expense and material requests.</p>
                </div>
                <Link href="/requests/create">
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" /> Create Request
                    </Button>
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row gap-4 justify-between">
                        <div className="relative w-full md:w-64">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Search project, amount..." 
                                className="pl-8" 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                             <select 
                                className="flex h-10 w-[140px] items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={statusFilter} 
                                onChange={(e) => setStatusFilter(e.target.value)}
                             >
                                <option value="ALL">All Status</option>
                                <option value="SUBMITTED">Pending</option>
                                <option value="APPROVED">Approved</option>
                                <option value="REJECTED">Rejected</option>
                                <option value="FULFILLED">Fulfilled</option>
                            </select>
                             <select 
                                className="flex h-10 w-[140px] items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={typeFilter} 
                                onChange={(e) => setTypeFilter(e.target.value)}
                             >
                                <option value="ALL">All Types</option>
                                <option value="MATERIAL">Material</option>
                                <option value="CASH">Cash</option>
                                <option value="LABOR">Labor</option>
                            </select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
                                    <tr>
                                        <th className="p-4">Date</th>
                                        <th className="p-4">Project</th>
                                        <th className="p-4">Type / Category</th>
                                        <th className="p-4">Amount</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {filteredRequests.map((req) => {
                                        const project = projects[req.projectId];
                                        return (
                                            <tr key={req.id} className="hover:bg-muted/5">
                                                <td className="p-4 whitespace-nowrap">
                                                    {new Date(req.requestedAt).toLocaleDateString("id-ID", { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    <div className="text-xs text-muted-foreground">
                                                        {new Date(req.requestedAt).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </td>
                                                <td className="p-4 font-medium">
                                                    {project?.info?.name || "Unknown Project"}
                                                    <div className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]">{req.note}</div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="font-medium">{req.type}</div>
                                                    <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600 uppercase">
                                                        {req.category}
                                                    </span>
                                                </td>
                                                <td className="p-4 font-bold">
                                                    {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(req.amount)}
                                                </td>
                                                <td className="p-4">
                                                    {getStatusBadge(req.status)}
                                                </td>
                                                <td className="p-4 text-right">
                                                    {req.status === 'SUBMITTED' && (
                                                        <div className="flex justify-end gap-2">
                                                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                                                                onClick={() => { setSelectedRequest(req); setIsApproveDialogOpen(true); }}
                                                            >
                                                                <CheckCircle2 className="h-5 w-5" />
                                                            </Button>
                                                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                onClick={() => { setSelectedRequest(req); setIsRejectDialogOpen(true); }}
                                                            >
                                                                <XCircle className="h-5 w-5" />
                                                            </Button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {filteredRequests.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-8 text-center text-muted-foreground">
                                                No requests found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <ConfirmDialog 
                isOpen={isApproveDialogOpen}
                onClose={() => setIsApproveDialogOpen(false)}
                onConfirm={handleApprove}
                title="Approve Request"
                description={`This will LOCK the budget of ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(selectedRequest?.amount || 0)} from the RAP. Proceed?`}
                variant="default" // Non-destructive, but important
            />

            <ConfirmDialog 
                isOpen={isRejectDialogOpen}
                onClose={() => setIsRejectDialogOpen(false)}
                onConfirm={handleReject}
                title="Reject Request"
                description="Are you sure you want to reject this request?"
                variant="destructive"
            />
        </div>
    );
}
