"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "../../../../components/ui/dialog";
import { Button } from "../../../../components/ui/button";
import { useAuth } from "../../../../components/auth/AuthContext";
import { useQuery } from "@tanstack/react-query";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string | null;
}

export default function ViewUserModal({ open, onOpenChange, userId }: Props) {
  const { token } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["view-user", userId],
    queryFn: () =>
      fetch(`/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
    enabled: open && !!userId,
  });

  const user = data || {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div>Loading...</div>
        ) : (
          <div className="space-y-5">
            <Detail label="Name" value={user.name} />
            <Detail label="Email" value={user.email} />
            <Detail label="Phone" value={user.phone} />
            <Detail label="Office ID" value={user.officeId} />
            <Detail
              label="Status"
              value={
                user.revoked
                  ? "Revoked"
                  : user.isApproved
                  ? "Approved"
                  : "Pending"
              }
            />

            <Detail
              label="Created At"
              value={new Date(user.createdAt || "").toLocaleString()}
              full
            />
          </div>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const Detail = ({ label, value, full = false }: any) => (
  <div className={`flex flex-col ${full ? "col-span-2" : ""}`}>
    <span className="text-xs text-gray-500">{label}</span>
    <span className="text-sm font-medium mt-1">
      {value || <span className="text-gray-400">—</span>}
    </span>
  </div>
);
