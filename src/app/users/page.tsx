"use client";

import { useEffect, useState } from "react";
import { RTDBDirectorRepository } from "@/data/repositories/directorRepository";
import { Director } from "@/domain/models/director";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Mail, Phone, Search } from "lucide-react";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import { DirectorForm } from "@/components/organization/DirectorForm";
import { Input } from "@/components/ui/input";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { Project } from "@/domain/models/project";
import { Badge } from "@/components/ui/badge";
import { DollarSign } from "lucide-react";

export default function UsersPage() {
  const [users, setUsers] = useState<Director[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Director | null>(null);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const directorRepo = new RTDBDirectorRepository();
  const projectRepo = new RTDBProjectRepository();

  const loadData = async () => {
    setLoading(true);
    const [directorsData, projectsData] = await Promise.all([
        directorRepo.getDirectors(),
        projectRepo.getProjects()
    ]);
    setUsers(directorsData);
    setProjects(projectsData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteUser = async (id: string) => {
    await directorRepo.deleteDirector(id);
    setUserToDelete(null);
    loadData();
  };

  const calculateProjectIncome = (userId: string) => {
      let total = 0;
      projects.forEach(project => {
          if (project.roles) {
              project.roles.forEach(role => {
                  if (role.assignedTo === userId) {
                      if (role.feeType === "Fixed") {
                          total += role.feeValue;
                      } else {
                          // Percentage of budget
                          total += (role.feeValue / 100) * (project.info?.contractValue || 0);
                      }
                  }
              });
          }
      });
      return total;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.positions && user.positions.some(p => p.toLowerCase().includes(searchTerm.toLowerCase()))) ||
    (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">Manage all personnel and staff members.</p>
        </div>
        <Button onClick={() => { setEditingUser(null); setIsUserModalOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Add New User
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
            placeholder="Search users..." 
            className="md:w-[300px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading users...</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredUsers.length === 0 ? (
                <div className="col-span-full text-center py-10 text-muted-foreground">
                    No users found.
                </div>
            ) : (
                filteredUsers.map((user) => (
                    <Card key={user.id} className="overflow-hidden hover:shadow-lg transition-all group relative">
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 z-10">
                            <Button variant="secondary" size="icon" className="h-8 w-8" onClick={(e) => {
                                e.stopPropagation();
                                setEditingUser(user);
                                setIsUserModalOpen(true);
                            }}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="destructive" size="icon" className="h-8 w-8" onClick={(e) => {
                                e.stopPropagation();
                                setUserToDelete(user.id);
                            }}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                        
                        <CardContent className="p-6 text-center">
                            <Avatar className="h-20 w-20 mx-auto mb-4 border-2 border-primary/20">
                                <AvatarImage src={user.photoUrl || `https://ui-avatars.com/api/?name=${user.name}&background=random`} />
                                <AvatarFallback>{user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            
                            <h3 className="font-bold text-lg truncate" title={user.name}>{user.name}</h3>
                            <div className="mb-4 flex flex-wrap gap-1 justify-center min-h-[24px]">
                                {user.positions && user.positions.length > 0 ? (
                                    user.positions.map((pos, index) => (
                                        <span key={index} className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary truncate max-w-[150px]">
                                            {pos}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs text-muted-foreground italic">No Role Assigned</span>
                                )}
                            </div>

                            <div className="space-y-2 text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg text-left">
                                <div className="flex items-center gap-2 truncate">
                                    <Mail className="h-3 w-3 shrink-0" />
                                    <span className="truncate">{user.email || "No email"}</span>
                                </div>
                                <div className="flex items-center gap-2 truncate">
                                    <Phone className="h-3 w-3 shrink-0" />
                                    <span className="truncate">{user.phone || "No phone"}</span>
                                </div>
                                {user.address && (
                                    <div className="flex items-center gap-2 truncate" title={user.address}>
                                        <span className="font-semibold shrink-0">Addr:</span>
                                        <span className="truncate">{user.address}</span>
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 pt-4 border-t">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground font-medium">Est. Project Income</span>
                                    <Badge variant="outline" className="flex items-center gap-1 bg-green-50 text-green-700 border-green-200">
                                        <DollarSign className="h-3 w-3" />
                                        {formatCurrency(calculateProjectIncome(user.id))}
                                    </Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))
            )}
        </div>
      )}

      <Modal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        title={editingUser ? "Edit User" : "Add New User"}
      >
        <DirectorForm 
            initialData={editingUser}
            onSuccess={() => {
                setIsUserModalOpen(false);
                loadData();
            }}
            onCancel={() => setIsUserModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog 
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={() => userToDelete && handleDeleteUser(userToDelete)}
        title="Delete User"
        description="Are you sure you want to delete this user? This will remove them from any assigned roles."
        variant="destructive"
      />
    </div>
  );
}
