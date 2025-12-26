"use client";

import { Bell, Search, User } from "lucide-react";

export function Header() {
  return (
    <header className="h-16 border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search projects..."
            className="h-9 w-64 rounded-full border bg-muted/50 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-full hover:bg-muted transition-colors">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 border border-card" />
        </button>
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border">
          <User className="h-4 w-4 text-primary" />
        </div>
      </div>
    </header>
  );
}
