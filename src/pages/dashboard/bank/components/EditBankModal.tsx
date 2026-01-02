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
import { Input } from "../../../../components/ui/input";
import { Button } from "../../../../components/ui/button";
import { useAuth } from "../../../../components/auth/AuthContext";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "../../../../api/index";

interface EditBankModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bankId: string;
  onUpdated?: () => void;
}

interface BankFormData {
  bankName?: string;
  accountHolderName?: string;
  accountNumber?: string;
  ifsc?: string;
  branch?: string;
  upiId?: string;
  notes?: string;
}

export default function EditBankModal({
  open,
  onOpenChange,
  bankId,
  onUpdated,
}: EditBankModalProps) {
  const { token } = useAuth();

  const [form, setForm] = React.useState<BankFormData>({});
  const [errors, setErrors] = React.useState<{ api?: string }>({});

  React.useEffect(() => {
    if (!open) setForm({});
  }, [open]);

  const { data, isLoading } = useQuery({
    queryKey: ["bank-detail", bankId],
    queryFn: () =>
      api
        .get(`/admin/bank-details/${bankId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((r) => r.data),
    enabled: open && !!bankId,
  });

  React.useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const mutation = useMutation({
    mutationFn: () =>
      fetch(`/api/admin/bank-details/${bankId}`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(form),
      }).then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).message);
        return r.json();
      }),

    onSuccess: () => {
      onUpdated?.();
      onOpenChange(false);
    },
    onError: (err) => setErrors({ api: err.message }),
  });

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Bank Account</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="p-4">Loading...</div>
        ) : (
          <div className="space-y-3">
            {errors.api && <p className="text-red-500">{errors.api}</p>}

            <Input
              placeholder="Bank Name"
              value={form.bankName || ""}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            />

            <Input
              placeholder="Account Holder Name"
              value={form.accountHolderName || ""}
              onChange={(e) =>
                setForm({ ...form, accountHolderName: e.target.value })
              }
            />

            <Input
              placeholder="Account Number"
              value={form.accountNumber || ""}
              onChange={(e) =>
                setForm({ ...form, accountNumber: e.target.value })
              }
            />

            <Input
              placeholder="IFSC Code"
              value={form.ifsc || ""}
              onChange={(e) => setForm({ ...form, ifsc: e.target.value })}
            />

            <Input
              placeholder="Branch"
              value={form.branch || ""}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
            />

            <Input
              placeholder="UPI ID"
              value={form.upiId || ""}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
            />

            <textarea
              placeholder="Notes"
              rows={3}
              className="w-full border p-2 rounded"
              value={form.notes || ""}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>

          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
