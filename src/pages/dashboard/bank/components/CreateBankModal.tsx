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
import { useMutation } from "@tanstack/react-query";
import CompanySelect from "../../companies/components/CompanySelect";

interface CreateBankModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

export default function CreateBankModal({
  open,
  onOpenChange,
  onCreated,
}: CreateBankModalProps) {
  const { token } = useAuth();

  const [form, setForm] = React.useState({
    companyId: "",
    bankName: "",
    accountHolderName: "",
    accountNumber: "",
    ifsc: "",
    branch: "",
    upiId: "",
    notes: "",
  });

  const [errors, setErrors] = React.useState<{
    bankName?: string;
    accountHolderName?: string;
    accountNumber?: string;
    ifsc?: string;
    api?: string;
  }>({});

  const validate = () => {
    const e: any = {};
    if (!form.bankName.trim()) e.bankName = "Bank name is required";
    if (!form.accountHolderName.trim())
      e.accountHolderName = "Account holder name is required";
    if (!form.accountNumber.trim())
      e.accountNumber = "Account number is required";
    if (!form.ifsc.trim()) e.ifsc = "IFSC code is required";
    return e;
  };

  const mutation = useMutation({
    mutationFn: () =>
      fetch("/api/admin/bank-details", {
        method: "POST",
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
      onCreated?.();
      onOpenChange(false);
      setForm({
        companyId: "",
        bankName: "",
        accountHolderName: "",
        accountNumber: "",
        ifsc: "",
        branch: "",
        upiId: "",
        notes: "",
      });
    },
    onError: (err) => setErrors({ api: err.message }),
  });

  const handleSubmit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    mutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Bank Account</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {errors.api && <p className="text-red-500 text-sm">{errors.api}</p>}
          {/* <CompanySelect
            value={form.companyId}
            className="w-[300px]"
            onChange={(selected) => {
              if (selected) {
                setForm({
                  ...form,
                  companyId: selected.id,
                  companyName: selected.name,
                });
              } else {
                setForm({ ...form, companyId: "", companyName: "" });
              }
            }}
          /> */}
          {/* <Input
            placeholder="Company ID"
            value={form.companyId}
            onChange={(e) => setForm({ ...form, companyId: e.target.value })}
          /> */}

          <Input
            placeholder="Bank Name"
            value={form.bankName}
            onChange={(e) => setForm({ ...form, bankName: e.target.value })}
          />
          {errors.bankName && (
            <p className="text-xs text-red-500">{errors.bankName}</p>
          )}

          <Input
            placeholder="Account Holder Name"
            value={form.accountHolderName}
            onChange={(e) =>
              setForm({ ...form, accountHolderName: e.target.value })
            }
          />
          {errors.accountHolderName && (
            <p className="text-xs text-red-500">{errors.accountHolderName}</p>
          )}

          <Input
            placeholder="Account Number"
            value={form.accountNumber}
            onChange={(e) =>
              setForm({ ...form, accountNumber: e.target.value })
            }
          />
          {errors.accountNumber && (
            <p className="text-xs text-red-500">{errors.accountNumber}</p>
          )}

          <Input
            placeholder="IFSC Code"
            value={form.ifsc}
            onChange={(e) => setForm({ ...form, ifsc: e.target.value })}
          />
          {errors.ifsc && <p className="text-xs text-red-500">{errors.ifsc}</p>}

          <Input
            placeholder="Branch"
            value={form.branch}
            onChange={(e) => setForm({ ...form, branch: e.target.value })}
          />

          <Input
            placeholder="UPI ID"
            value={form.upiId}
            onChange={(e) => setForm({ ...form, upiId: e.target.value })}
          />

          <textarea
            placeholder="Notes"
            rows={3}
            className="w-full border p-2 rounded"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>

          <Button onClick={handleSubmit} disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : "Add Bank"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
