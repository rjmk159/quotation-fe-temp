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
import CategorySelect from "../../categories/components/CategorySelect";
interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accessoryId: string | null;
  onUpdated?: () => void;
}

export default function EditAccessoryModal({
  open,
  onOpenChange,
  accessoryId,
  onUpdated,
}: Props) {
  const { token } = useAuth();
  const [form, setForm] = React.useState<any>({});
  const [errors, setErrors] = React.useState<any>({});

  React.useEffect(() => {
    if (!open) setForm({});
  }, [open]);

  const { isLoading } = useQuery({
    queryKey: ["admin-accessory", accessoryId],
    queryFn: () =>
      fetch(`/api/admin/accessories/${accessoryId}`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then((r) => r.json()),
    enabled: open && !!accessoryId,
    onSuccess(data) {
      setForm(data);
    },
  });

  const mutation = useMutation({
    mutationFn: () =>
      fetch(`/api/admin/accessories/${accessoryId}`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(form),
      }).then(async (r) => {
        if (!r.ok) {
          const err = await r.json().catch(() => ({}));
          throw new Error(err.message || "Update failed");
        }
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fr = new FileReader();
    fr.onload = () =>
      setForm((f: any) => ({
        ...f,
        image: String(fr.result),
      }));
    fr.readAsDataURL(file);
  };

  const validate = () => {
    const e: any = {};
    if (!form.name?.trim()) e.name = "Name is required";
    return e;
  };

  const submit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    mutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Accessory</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="p-4">Loading...</div>
        ) : (
          <div className="space-y-3">
            {errors.api && <p className="text-red-500 text-sm">{errors.api}</p>}

            <div>
              <Input
                placeholder="Accessory Name"
                value={form.name || ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
              )}
            </div>

            <CategorySelect
              value={form.categoryId}
              className="w-[300px]"
              onChange={(selected) => {
                if (selected) {
                  setForm({
                    ...form,
                    categoryId: selected.id,
                    categoryName: selected.name,
                  });
                } else {
                  setForm({ ...form, categoryId: "", categoryName: "" });
                }
              }}
            />

            <Input
              placeholder="SKU (optional)"
              value={form.sku || ""}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />

            <textarea
              placeholder="Description"
              className="w-full border rounded p-2 text-sm"
              rows={3}
              value={form.description || ""}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <div>
              <label className="text-xs font-medium mb-1 block">
                Image (optional)
              </label>
              <Input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              {form.image && (
                <img
                  src={form.image}
                  alt="preview"
                  className="h-16 w-16 mt-2 rounded object-cover border"
                />
              )}
            </div>

            <div className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={!!form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              <span className="text-sm">Active</span>
            </div>
          </div>
        )}

        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button onClick={submit} disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
