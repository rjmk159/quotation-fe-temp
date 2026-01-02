"use client";

import {
  Package,
  Users,
  Home,
  PlusCircle,
  List,
  KeyRound,
  FileEdit,
  Building,
  Currency,
} from "lucide-react";
import { Button } from "../ui/button";
import { useLocation } from "wouter";
import { navigate } from "wouter/use-hash-location";
import { cn } from "../../lib/utils";
import { useAuth } from "../auth/AuthContext";

export function SidebarV2() {
  const [location] = useLocation();
  const { userDetails } = useAuth();
  const navItems = [
    { label: "Home", icon: Home, path: "/" },
    // { label: "Create Quotation", icon: PlusCircle, path: "/quotation/create" },
    { label: "Quotations", icon: List, path: "/quotations" },

    { label: "Users", icon: Users, path: "/admin/users", admin: true },
    {
      label: "Companies",
      icon: Building,
      path: "/admin/companies",
      admin: true,
    },
        {
      label: "Bank Accounts",
      icon: Currency,
      path: "/admin/bank-accounts",
      admin: true,
    },
    {
      label: "Categories",
      icon: PlusCircle,
      path: "/admin/categories",
      admin: true,
    },
    {
      label: "Accessories",
      icon: Package,
      path: "/admin/accessories",
      admin: true,
    },

    { label: "Edit Profile", icon: FileEdit, path: "/profile" },
    { label: "Change Password", icon: KeyRound, path: "/change-password" },
  ];

  return (
    <nav className="p-2 h-[calc(100vh-104px)] overflow-y-auto">
      <div className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location === item.path;
          if (item.admin) {
            const user = userDetails ? JSON.parse(userDetails) : null;
            if (!user || user.role !== "admin") {
              return null;
            }
          }
          return (
            <Button
              variant={active ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start text-left h-auto p-3",
                active &&
                  "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
              onClick={() => navigate(item.path)}
              data-testid={`button-page-${item.path}`}
            >
              <Icon className="h-4 w-4 mr-3 flex-shrink-0" />
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">{item.label}</div>
              </div>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
