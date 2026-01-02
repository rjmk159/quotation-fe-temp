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
  accessoryId: string | null;
}

export default function ViewAccessoryModal({
  open,
  onOpenChange,
  accessoryId,
}: Props) {
  const { token } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["view-accessory", accessoryId],
    queryFn: () =>
      fetch(`/api/admin/accessories/${accessoryId}`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then((r) => r.json()),
    enabled: open && !!accessoryId,
  });

  const acc = data || {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Accessory Details</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="p-4">Loading...</div>
        ) : (
          <div className="space-y-3">
            {acc.image && (
              <img
                src={acc.image}
                alt={acc.name}
                className="h-24 w-24 rounded object-cover border"
              />
            )}

            <div>
              <div className="text-xs text-gray-500">Name</div>
              <div className="text-sm font-medium">{acc.name}</div>
            </div>

            <div>
              <div className="text-xs text-gray-500">Category</div>
              <div className="text-sm">
                {acc.categoryName || acc.categoryId || "—"}
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500">SKU</div>
              <div className="text-sm">{acc.sku || "—"}</div>
            </div>

            <div>
              <div className="text-xs text-gray-500">Description</div>
              <div className="text-sm whitespace-pre-wrap">
                {acc.description || "—"}
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500">Status</div>
              <div className="text-sm">
                {acc.isActive ? "Active" : "Disabled"}
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500">Created By</div>
              <div className="text-sm">
                {acc.createdBy?.name || acc.createdBy?.email || "—"}
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500">Last Updated</div>
              <div className="text-sm">
                {acc.updatedAt
                  ? new Date(acc.updatedAt).toLocaleString()
                  : "—"}
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button variant="ghost">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
