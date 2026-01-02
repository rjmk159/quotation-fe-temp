"use client";

import { useEffect, useState } from "react";
import logo from "../../assets/logo.svg";
import { navigate } from "wouter/use-hash-location";
import { SidebarV2 } from "./Sidebarv2";
import { Button } from "./button";
import { UserProfileMenu } from "./UserProfileMenu";
import { Card, CardContent, CardTitle } from "./card";
import { useMutation } from "@tanstack/react-query";
import api from "../../api/index";
import { toast } from "../../hooks/use-toast";

export default function DashboardWrapper({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  const [user, setUser] = useState<any>(null);

const createQuotation = useMutation({
  mutationFn: async () => {
    const res = await api.post("/quotations", {
      status: "draft",
    });
    return res.data;
  },
  onSuccess: (data) => {
    toast({ title: "Quotation Created" , description: "Add details to your new quotation." });
    navigate(`/quotations/${data._id}/page/1`);
  },
  onError: (err: any) => {
    toast({
      title: "Error",
      variant: "destructive",
      description:
        err?.response?.data?.message || "Failed to create quotation",
    });
  },
});

const handleCreateQuotation = () => {
  createQuotation.mutate();
};



  useEffect(() => {
    const u = localStorage.getItem("auth_user");
    if (u) setUser(JSON.parse(u));
  }, []);

  return (
    <div className="h-screen flex bg-background">
      {/* Left Sidebar - Navigation */}
      <div className="w-64 border-r border-border bg-card">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 mb-2">
            <img
              src={logo}
              alt="Logo"
              className="h-8 w-8 p-1 rounded-full border border-border"
            />
            <h1 className="text-lg font-semibold">Quotation Generator</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Professional A4 Quotations
          </p>
        </div>
        <SidebarV2 />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Action Bar */}
        <div className="flex items-center gap-2 justify-end p-4 border-b border-border bg-card">
          <Button size="sm" onClick={handleCreateQuotation} disabled={createQuotation.isPending}>
            {createQuotation.isPending ? "Creating..." : "Create New Quotation"}
          </Button>
          <UserProfileMenu />
        </div>

        <div className="flex h-full overflow-hidden">
          <div className="p-6 overflow-y-auto h-full w-full">
            <Card>
              <CardTitle className="text-2xl font-bold text-gray-800 p-6 pb-0">
                {title}
              </CardTitle>
              <CardContent className="p-6">{children}</CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
