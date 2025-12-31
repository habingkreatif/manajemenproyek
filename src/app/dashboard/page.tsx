"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Briefcase,
  Users,
  DollarSign,
  TrendingUp,
  Activity,
  ArrowUpRight,
} from "lucide-react";
import { useState, useEffect } from "react";
import { RTDBProjectRepository } from "@/data/repositories/projectRepository";
import { Project } from "@/domain/models/project";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const repo = new RTDBProjectRepository();

  useEffect(() => {
    repo.getProjects().then(setProjects);
  }, []);

  const totalProjects = projects.length;
  // Revenue here is sum of contract values.
  const totalRevenue = projects.reduce((acc, curr) => acc + (curr.info?.contractValue || 0), 0);

  const stats = [
    {
      title: "Total Projects",
      value: totalProjects.toString(),
      change: "+2 from last month",
      icon: Briefcase,
    },
    {
      title: "Active Projects",
      value: projects.filter(p => p.info?.status === "In Progress").length.toString(),
      change: "Currently running",
      icon: Activity,
    },
    {
      title: "Total Budget",
      value: new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumSignificantDigits: 3 }).format(totalRevenue),
      change: "+15% from last month",
      icon: DollarSign,
    },
    {
      title: "Project Efficiency",
      value: "94%",
      change: "+2.4% success rate",
      icon: TrendingUp,
    },
  ];

  const recentProjects = projects.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Projects */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Project Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Budget</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentProjects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium">{project.id.substring(0, 8)}</TableCell>
                    <TableCell>{project.info?.name || "Untitled"}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          project.info?.status === "Completed"
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                            : project.info?.status === "In Progress"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
                        }`}
                      >
                        {project.info?.status || "Planning"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                       {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumSignificantDigits: 3 }).format(project.info?.contractValue || 0)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Recent Activity / Financial Quick View */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Financial Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {[
                {
                  amount: "+$250,000",
                  description: "Payment received from Skyview",
                  date: "Today, 2:34 PM",
                  icon: ArrowUpRight,
                  color: "text-green-500",
                },
                {
                  amount: "-$45,000",
                  description: "Material purchase for Highway",
                  date: "Yesterday",
                  icon: Activity,
                  color: "text-red-500",
                },
                {
                  amount: "-$125,000",
                  description: "Salary payout (Directors)",
                  date: "2 days ago",
                  icon: Users,
                  color: "text-red-500",
                },
              ].map((activity, i) => (
                <div key={i} className="flex items-center">
                   <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.date}
                    </p>
                  </div>
                  <div className={`ml-auto font-medium ${activity.color}`}>
                    {activity.amount}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

