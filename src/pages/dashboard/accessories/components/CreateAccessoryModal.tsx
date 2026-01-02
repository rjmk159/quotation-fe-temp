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
import CategorySelect from "../../categories/components/CategorySelect";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

export default function CreateAccessoryModal({
  open,
  onOpenChange,
  onCreated,
}: Props) {
  const { token } = useAuth();

  const [form, setForm] = React.useState({
    name: "",
    description: "",
    image: "",
    categoryId: "",
    categoryName: "",
    sku: "",
    isActive: true,
  });

  const [errors, setErrors] = React.useState<any>({});

  const validate = () => {
    const e: any = {};
    if (!form.name.trim()) e.name = "Name is required";
    return e;
  };

  const mutation = useMutation({
    mutationFn: () =>
      fetch("/api/admin/accessories", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(form),
      }).then(async (r) => {
        if (!r.ok) {
          const err = await r.json().catch(() => ({}));
          throw new Error(err.message || "Failed to create accessory");
        }
        return r.json();
      }),
    onSuccess() {
      onCreated?.();
      onOpenChange(false);
      setForm({
        name: "",
        description: "",
        image: "",
        categoryId: "",
        categoryName: "",
        sku: "",
        isActive: true,
      });
      setErrors({});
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
      setForm((f) => ({
        ...f,
        image: String(fr.result),
      }));
    fr.readAsDataURL(file); // base64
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
          <DialogTitle>Create Accessory</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {errors.api && <p className="text-red-500 text-sm">{errors.api}</p>}

          <div>
            <Input
              placeholder="Accessory Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && (
              <p className="text-xs text-red-500 mt-1">{errors.name}</p>
            )}
          </div>

          <CategorySelect
            value={form.categoryId && form.categoryName ? { id: form.categoryId, name: form.categoryName } : null}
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
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
          />

          <textarea
            placeholder="Description"
            className="w-full border rounded p-2 text-sm"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div>
            <label className="text-xs font-medium mb-1 block">
              Image (optional)
            </label>
            <Input type="file" accept="image/*" onChange={handleImageChange} />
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
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span className="text-sm">Active</span>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button onClick={submit} disabled={mutation.isPending}>
            {mutation.isPending ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
