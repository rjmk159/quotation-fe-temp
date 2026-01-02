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

export default function ViewBankModal({ open, onOpenChange, bankId }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bankId: string;
}) {
  const { token } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["view-bank", bankId],
    queryFn: () =>
      fetch(`/api/admin/bank-details/${bankId}`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then((r) => r.json()),
    enabled: open && !!bankId,
  });

  const bank = data || {};

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Bank Details</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="p-4 text-center">Loading...</div>
        ) : (
          <div className="space-y-4">

            <Detail label="Bank Name" value={bank.bankName} />
            <Detail label="Account Holder" value={bank.accountHolderName} />
            <Detail label="Account Number" value={bank.accountNumber} />
            <Detail label="IFSC" value={bank.ifsc} />
            <Detail label="Branch" value={bank.branch} />
            <Detail label="UPI ID" value={bank.upiId} />
            <Detail label="Company" value={bank.companyId?.name} />

            <Detail label="Notes" value={bank.notes} full />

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

const Detail = ({ label, value, full = false }: {
  label: string;
  value?: string;
  full?: boolean;
}) => (
  <div className={`flex flex-col ${full ? "col-span-2" : ""}`}>
    <span className="text-xs text-gray-500">{label}</span>
    <span className="text-sm font-medium mt-1">
      {value || <span className="text-gray-400">—</span>}
    </span>
  </div>
);
