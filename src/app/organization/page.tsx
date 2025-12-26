"use client";

import { useEffect, useState } from "react";
import { RTDBDirectorRepository } from "@/data/repositories/directorRepository";
import { Director } from "@/domain/models/director";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Mail, Phone, Plus, Pencil, Trash2, Users } from "lucide-react";
import { COMPENSATION_RULES, getCompensationRule } from "@/constants/compensation";
import { Modal, ConfirmDialog } from "@/components/ui/modal";

interface OrgCardProps {
    rule: any;
    director?: Director;
    onClick: () => void;
    onUnassign: () => void;
    isMain?: boolean;
    compact?: boolean;
}

const OrgCard = ({ rule, director, onClick, onUnassign, isMain, compact }: OrgCardProps) => {
    return (
        <Card 
            className={`overflow-hidden hover:shadow-lg transition-all group relative ${!director ? 'border-dashed border-2 cursor-pointer hover:border-primary/50' : ''} ${isMain ? 'border-primary/50 shadow-md' : ''}`}
            onClick={onClick}
        >
            {director && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 z-10">
                    <Button variant="destructive" size="icon" className="h-6 w-6" onClick={(e) => {
                        e.stopPropagation();
                        onUnassign();
                    }}>
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </div>
            )}

            <div className={`${compact ? 'h-12' : 'h-24'} ${director ? (isMain ? 'bg-gradient-to-r from-amber-500 to-orange-600' : (rule.category === 'Office' ? 'bg-gradient-to-r from-emerald-600 to-teal-600' : 'bg-gradient-to-r from-blue-600 to-cyan-600')) : 'bg-muted'}`}></div>
            <CardContent className={`pt-0 ${compact ? '-mt-6' : '-mt-12'} text-center pb-4`}>
                <Avatar className={`${compact ? 'h-12 w-12' : 'h-24 w-24'} border-4 border-background mx-auto`}>
                    {director ? (
                        <>
                            <AvatarImage src={director.photoUrl || `https://ui-avatars.com/api/?name=${director.name}&background=random`} />
                            <AvatarFallback>{director.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </>
                    ) : (
                        <AvatarFallback className="bg-muted text-muted-foreground">?</AvatarFallback>
                    )}
                </Avatar>
                
                <div className="mt-2 space-y-1">
                    <h3 className={`${compact ? 'text-sm' : 'text-lg'} font-bold truncate px-2`}>{director ? director.name : "Vacant"}</h3>
                    <Badge variant={isMain ? "default" : "secondary"} className={`px-2 py-0.5 ${compact ? 'text-[10px]' : 'text-xs'}`}>
                        {rule.role}
                    </Badge>
                </div>

                {!compact && director && (
                    <div className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
                        <div className="flex items-center justify-center gap-2">
                            <Mail className="h-3 w-3" />
                            <span className="truncate max-w-[150px]">{director.email || "-"}</span>
                        </div>
                    </div>
                )}
                 
                 <div className={`mt-4 pt-2 border-t text-xs text-muted-foreground bg-muted/20 ${compact ? '-mx-6 -mb-4 p-2' : '-mx-6 -mb-4 p-3'}`}>
                    <div className="flex justify-between items-center mb-1 gap-2">
                        <span className="font-semibold text-[10px] uppercase tracking-wider">Formula</span>
                        <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px] font-mono">
                            {`${rule.percentage * 100}%`}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default function OrganizationPage() {
  const [directors, setDirectors] = useState<Director[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [targetRole, setTargetRole] = useState<string | null>(null);
  const [unassignTarget, setUnassignTarget] = useState<{ director: Director, role: string } | null>(null);

  const repo = new RTDBDirectorRepository();

  const loadDirectors = async () => {
    setLoading(true);
    const data = await repo.getDirectors();
    setDirectors(data);
    setLoading(false);
  };

  useEffect(() => {
    loadDirectors();
  }, []);

  const handleUnassign = async () => {
      if (!unassignTarget) return;
      const { director, role } = unassignTarget;
      
      const newPositions = (director.positions || []).filter(p => p.toLowerCase() !== role.toLowerCase());
      await repo.updateDirector(director.id, { positions: newPositions });
      
      setUnassignTarget(null);
      loadDirectors();
  };
  
  // Re-writing the whole block to be compatible with existing state for now, but realizing I need to change state type.
  // Let's do the state change in a separate edit if needed, or inline it if I can.
  // Let's stick to the function logic first.
  
  const handleAssignUser = async (userId: string) => {
      if (!targetRole) return;
      
      // 1. Find if anyone currently holds this role and unassign them (remove role from their list)
      const currentHolder = directors.find(d => d.positions?.map(p => p.toLowerCase()).includes(targetRole.toLowerCase()));
      if (currentHolder) {
          const newPositions = (currentHolder.positions || []).filter(p => p.toLowerCase() !== targetRole.toLowerCase());
          await repo.updateDirector(currentHolder.id, { positions: newPositions });
      }

      // 2. Assign new user
      const user = directors.find(d => d.id === userId);
      const rule = getCompensationRule(targetRole);
      
      if (user) {
          // Add new role to positions array (avoid duplicates)
          const currentPositions = user.positions || [];
          const newPositions = [...new Set([...currentPositions, targetRole])];
          
          const updates: Partial<Director> = { positions: newPositions };
          
          await repo.updateDirector(userId, updates);
      }

      setIsAssignmentModalOpen(false);
      loadDirectors();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organization Structure</h1>
          <p className="text-muted-foreground">The leadership team behind Habs Konstruksi Karya.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading structure...</div>
      ) : (
        <div className="space-y-12 pb-20 pt-8">
            
            {/* Direksi Section */}
            <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Building2 className="h-6 w-6 text-primary" />
                    Direksi
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {COMPENSATION_RULES.filter(r => r.category === "Board").map(rule => {
                        const director = directors.find(d => d.positions?.some(p => p.toLowerCase() === rule.role.toLowerCase()));
                        return (
                            <OrgCard 
                                key={rule.role}
                                rule={rule} 
                                director={director} 
                                onClick={() => {
                                    setTargetRole(rule.role);
                                    setIsAssignmentModalOpen(true);
                                }}
                                onUnassign={() => setUnassignTarget({ director: director!, role: rule.role })}
                                isMain={true}
                                compact={false}
                            />
                        );
                    })}
                </div>
            </div>

            {/* Officer Section */}
            <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Users className="h-6 w-6 text-primary" />
                    Officer
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                     {COMPENSATION_RULES.filter(r => r.category === "Office").map(rule => {
                        const director = directors.find(d => d.positions?.some(p => p.toLowerCase() === rule.role.toLowerCase()));
                        return (
                            <OrgCard 
                                key={rule.role}
                                rule={rule} 
                                director={director} 
                                onClick={() => {
                                    setTargetRole(rule.role);
                                    setIsAssignmentModalOpen(true);
                                }}
                                onUnassign={() => setUnassignTarget({ director: director!, role: rule.role })}
                                compact={false}
                            />
                        );
                    })}
                </div>
            </div>


             {/* Unassigned Pool */}
             {directors.filter(d => !d.positions || d.positions.length === 0).length > 0 && (
                 <div className="pt-12 border-t mt-12">
                    <h2 className="text-xl font-bold mb-4 text-muted-foreground">Unassigned Personnel</h2>
                    <div className="grid gap-6 md:grid-cols-4">
                         {directors.filter(d => !d.positions || d.positions.length === 0).map(director => (
                             <Card key={director.id} className="overflow-hidden hover:shadow-md transition-all group relative opacity-75 hover:opacity-100">
                                    <div className="p-4 text-center">
                                         <Avatar className="h-12 w-12 mx-auto mb-2">
                                            <AvatarImage src={`https://ui-avatars.com/api/?name=${director.name}&background=random`} />
                                            <AvatarFallback>{director.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                        </Avatar>
                                        <h3 className="font-bold text-sm">{director.name}</h3>
                                        <p className="text-xs text-muted-foreground">No Active Role</p>
                                    </div>
                             </Card>
                         ))}
                    </div>
                 </div>
             )}
        </div>
      )}

      <Modal
        isOpen={isAssignmentModalOpen}
        onClose={() => setIsAssignmentModalOpen(false)}
        title={`Assign Role: ${targetRole || ""}`}
      >
             <div className="space-y-4">
                 <p className="text-sm text-muted-foreground">Select a user to assign as <strong>{targetRole}</strong>.</p>
                 <div className="grid gap-2 max-h-[400px] overflow-y-auto">
                     {directors.map(u => (
                         <div 
                            key={u.id} 
                            className={`flex items-center justify-between p-3 border rounded-lg hover:bg-muted cursor-pointer transition-colors ${u.positions?.includes(targetRole || "") ? 'bg-primary/10 border-primary' : ''}`}
                            onClick={() => handleAssignUser(u.id)}
                         >
                             <div className="flex items-center gap-3">
                                 <Avatar className="h-8 w-8">
                                    <AvatarImage src={`https://ui-avatars.com/api/?name=${u.name}&background=random`} />
                                    <AvatarFallback>{u.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                 </Avatar>
                                 <div>
                                    <p className="font-medium text-sm">{u.name}</p>
                                    <div className="flex gap-1 flex-wrap">
                                        {u.positions && u.positions.map((p, i) => (
                                            <Badge key={i} variant="outline" className="text-[10px] px-1 py-0 h-4">{p}</Badge>
                                        ))}
                                    </div>
                                 </div>
                             </div>
                             {u.positions?.includes(targetRole || "") && (
                                 <Badge className="text-[10px]" variant="secondary">Current</Badge>
                             )}
                         </div>
                     ))}
                 </div>
                 <div className="bg-muted/30 p-3 rounded text-xs text-muted-foreground text-center">
                    Manage users in the <a href="/users" className="underline hover:text-primary">User Management</a> page.
                 </div>
             </div>
      </Modal>

      <ConfirmDialog 
        isOpen={!!unassignTarget}
        onClose={() => setUnassignTarget(null)}
        onConfirm={handleUnassign}
        title="Unassign User"
        description={`Are you sure you want to remove ${unassignTarget?.director.name} from the position of ${unassignTarget?.role}?`}
        variant="destructive"
      />
    </div>
  );
}
