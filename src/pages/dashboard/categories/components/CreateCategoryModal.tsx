"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogClose,
  DialogTitle,
} from "../../../../components/ui/dialog";
import { Input } from "../../../../components/ui/input";
import { Button } from "../../../../components/ui/button";
import { useAuth } from "../../../../components/auth/AuthContext";
import { useMutation, useQuery } from "@tanstack/react-query";
import CategorySelect from "./CategorySelect";
import { X } from "lucide-react";
import { toast } from "../../../../hooks/use-toast";

const MAX_IMAGES = 10;

export default function CreateCategoryModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}) {
  const { token } = useAuth();

  const [images, setImages] = React.useState<File[]>([]);
  const [dragActive, setDragActive] = React.useState(false);

  const [form, setForm] = React.useState({
    name: "",
    description: "",
    parent: "",
    isActive: true,
  });

  const [errors, setErrors] = React.useState<{ name?: string }>({});

  useQuery({
    queryKey: ["category-parent-list"],
    queryFn: () =>
      fetch(`/api/admin/categories?page=1&limit=1000`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then((r) => r.json()),
    enabled: open,
  });

  // ---------- IMAGE HANDLERS ----------
  const addImages = (files: File[]) => {
    setImages((prev) => {
      const combined = [...prev, ...files];
      return combined.slice(0, MAX_IMAGES);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    addImages(Array.from(e.dataTransfer.files));
  };

  // ---------- SUBMIT ----------
  const mutation = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("description", form.description);
      if (form.parent) fd.append("parent", form.parent);
      fd.append("isActive", String(form.isActive));
      if(!images.length) {
        toast({ title: "No Images", description: "Please upload at least one image.", variant: "destructive" });
        return
      };

      images.forEach((file) => fd.append("images", file));

      return fetch("/api/admin/categories", {
        method: "POST",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: fd,
      }).then(async (r) => {
        if (!r.ok) {
          const err = await r.json().catch(() => ({}));
          throw new Error(err.message || "Failed");
        }
        return r.json();
      });
    },

    onSuccess: () => {
      onCreated?.();
      onOpenChange(false);
      setImages([]);
      setForm({
        name: "",
        description: "",
        parent: "",
        isActive: true,
      });
      toast({ title: "Category Created", description: "The category has been created successfully." });
    },
  });

  const submit = () => {
    const e: any = {};
    if (!form.name.trim()) e.name = "Category name required";
    setErrors(e);
    if (Object.keys(e).length) return;
    mutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Category</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* NAME */}
          <div>
            <Input
              placeholder="Category Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && (
              <p className="text-xs text-red-500 mt-1">{errors.name}</p>
            )}
          </div>

          {/* DESCRIPTION */}
          <textarea
            className="w-full text-sm border rounded p-2 min-h-[80px]"
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
          />

          {/* PARENT */}
          <CategorySelect
            onChange={(e: any) =>
              setForm({ ...form, parent: e?.value || "" })
            }
            className="w-full"
          />

          {/* DROPZONE */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition
              ${
                dragActive
                  ? "border-yellow-500 bg-yellow-50"
                  : "border-gray-300"
              }`}
            onClick={() =>
              document.getElementById("category-images")?.click()
            }
          >
            <input
              id="category-images"
              type="file"
              multiple
              accept="image/*"
              hidden
              onChange={(e) =>
                addImages(Array.from(e.target.files || []))
              }
            />
            <p className="text-sm font-medium">
              Drag & drop images here or click to upload
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Max {MAX_IMAGES} images
            </p>
          </div>

          {/* IMAGE PREVIEW */}
          {images.length > 0 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <div
                  key={i}
                  className="relative group border rounded overflow-hidden"
                >
                  <img
                    src={URL.createObjectURL(img)}
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ACTIVE */}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm({ ...form, isActive: e.target.checked })
              }
            />
            Active
          </label>
        </div>

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button onClick={submit} disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : "Create Category"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
