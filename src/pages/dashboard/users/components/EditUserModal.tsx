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
import { useMutation, useQuery } from "@tanstack/react-query";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string | null;
  onUpdated?: () => void;
}

export default function EditUserModal({
  open,
  onOpenChange,
  userId,
  onUpdated,
}: Props) {
  const { token } = useAuth();

  const [form, setForm] = React.useState<any>({});
  const [errors, setErrors] = React.useState<any>({});

  React.useEffect(() => {
    if (!open) setForm({});
  }, [open]);

  const { isLoading, data } = useQuery({
    queryKey: ["user", userId],
    queryFn: () =>
      fetch(`/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
    enabled: open && !!userId,
  });

  React.useEffect(() => {
    if (data) {
      setForm(data);
    }
  }, [data]);

  const validate = () => {
    const e: any = {};
    if (!form.name?.trim()) e.name = "Name is required";
    if (!form.email?.trim()) e.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      e.email = "Invalid email format";
    if (form.phone && !/^\d{10}$/.test(form.phone))
      e.phone = "Phone must be 10 digits";
    return e;
  };

  const update = useMutation({
    mutationFn: () =>
      fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      }).then(async (r) => {
        if (!r.ok) throw new Error((await r.json())?.message);
        return r.json();
      }),
    onSuccess() {
      onUpdated?.();
      onOpenChange(false);
    },
    onError(err: any) {
      setErrors({ api: err.message });
    },
  });

  const submit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    update.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div>Loading...</div>
        ) : (
          <div className="space-y-3">
            {errors.api && <p className="text-red-500">{errors.api}</p>}

            <Input
              placeholder="Full Name"
              value={form.name || ""}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name}</p>
            )}

            <Input
              placeholder="Email"
              value={form.email || ""}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && (
              <p className="text-xs text-red-500">{errors.email}</p>
            )}

            <Input
              placeholder="Office ID"
              value={form.officeId || ""}
              onChange={(e) => setForm({ ...form, officeId: e.target.value })}
            />

            <Input
              placeholder="Phone"
              value={form.phone || ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {errors.phone && (
              <p className="text-xs text-red-500">{errors.phone}</p>
            )}

            <Input
              placeholder="New Password (optional)"
              type="password"
              value={form.password || ""}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />

            <div className="flex gap-3 items-center mt-3">
              <input
                type="checkbox"
                checked={form.isApproved && !form.revoked}
                onChange={(e) =>
                  setForm({
                    ...form,
                    isApproved: e.target.checked,
                    revoked: e.target.checked ? false : form.revoked,
                  })
                }
              />
              <label className="text-sm">Approved</label>
            </div>

            <div className="flex gap-3 items-center">
              <input
                type="checkbox"
                checked={form.revoked && !form.isApproved}
                onChange={(e) =>
                  setForm({
                    ...form,
                    revoked: e.target.checked,
                    isApproved: e.target.checked ? false : form.isApproved,
                  })
                }
              />
              <label className="text-sm">Revoked</label>
            </div>
          </div>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>

          <Button onClick={submit} disabled={update.isPending}>
            {update.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
