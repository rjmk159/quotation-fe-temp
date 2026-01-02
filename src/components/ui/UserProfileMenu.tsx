"use client";

import React, { useEffect, useState } from "react";
import { LogOut, User, Settings, Home } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "./dropdown-menu";

import { Avatar, AvatarImage, AvatarFallback } from "./avatar";
import { useAuth } from "../auth/AuthContext";
import { navigate } from "wouter/use-hash-location";
import { useLocation } from "wouter";

export function UserProfileMenu() {
  const [user, setUser] = useState<any>(null);
  const { logout } = useAuth();
  const [location] = useLocation();
    const isHomePage = location === "/";
  useEffect(() => {
    const u = localStorage.getItem("auth_user");
    if (u) setUser(JSON.parse(u));
  }, []);

  if (!user) return null;

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n: string, i: number) => i < 2 ? n[0] : "")
        .join("")
        .toUpperCase()
    : "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-3 p-1 rounded-md hover:bg-accent cursor-pointer">
        <Avatar>
          <AvatarImage src={user.avatar || ""} alt={user.name} />
          <AvatarFallback className="bg-white">{initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" sideOffset={8} align="end">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {user.name} ({user.officeId})
            </p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
            {user.phone && (
              <p className="text-xs text-muted-foreground">{user.phone}</p>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {!isHomePage ? <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => navigate("#/")}
        >
          <Home className="h-4 w-4 mr-2" />
          Home
        </DropdownMenuItem> : null}

        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer text-red-600 focus:text-red-600"
          onClick={logout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
