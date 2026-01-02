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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../../../api/index";
import { X } from "lucide-react";
import { toast } from "../../../../hooks/use-toast";

const MAX_IMAGES = 10;

interface ParentCategory {
  _id: string;
  name: string;
}

export default function EditCategoryModal({
  id,
  onClose,
  open,
}: {
  id: string | null;
  onClose: () => void;
  open: boolean;
}) {
  const { token } = useAuth();
  const qc = useQueryClient();

  const [newImages, setNewImages] = React.useState<File[]>([]);
  const [removeImages, setRemoveImages] = React.useState<string[]>([]);
  const [dragActive, setDragActive] = React.useState(false);

  const { data: category, isLoading } = useQuery({
    queryKey: ["category", id],
    queryFn: async () =>
      api
        .get(`/admin/categories/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((r) => r.data),
    enabled: !!id,
  });

  const { data: parents = [] } = useQuery({
    queryKey: ["categories-dropdown"],
    queryFn: () =>
      api.get("/admin/categories/select/dropdown").then((r) => r.data),
  });

  const [form, setForm] = React.useState({
    name: "",
    description: "",
    parentId: "",
  });

  React.useEffect(() => {
    if (category) {
      setForm({
        name: category.name,
        description: category.description || "",
        parentId: category.parentId?._id || "",
      });
      setRemoveImages([]);
      setNewImages([]);
    }
  }, [category]);

  // ---------- IMAGE HELPERS ----------
  const existingCount = category?.images?.length - removeImages.length || 0;

  const addImages = (files: File[]) => {
    const allowed = MAX_IMAGES - existingCount - newImages.length;
    if (allowed <= 0) return;

    setNewImages((prev) => [...prev, ...files.slice(0, allowed)]);
  };

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    addImages(Array.from(e.dataTransfer.files));
  };

  // ---------- UPDATE ----------
  const update = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("description", form.description);

      if (form.parentId) {
        fd.append("parentId", form.parentId);
      }

      fd.append("removeImages", JSON.stringify(removeImages));

      if (!newImages.length && existingCount === 0) {
        toast({
          title: "No Images",
          description: "Please upload at least one image.",
          variant: "destructive",
        });
        return;
      }

      newImages.forEach((file) => fd.append("images", file));

      return fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: fd,
      }).then((r) => r.json());
    },

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      toast({
        title: "Category Created",
        description: "The category has been created successfully.",
      });

      onClose();
    },
  });

  if (isLoading || !category) return null;

  return (
    <Dialog open={!!id && open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* NAME */}
          <Input
            placeholder="Category Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          {/* DESCRIPTION */}
          <textarea
            className="w-full text-sm border rounded p-2 min-h-[80px]"
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          {/* PARENT */}
          <select
            className="border p-2 rounded w-full"
            value={form.parentId}
            onChange={(e) => setForm({ ...form, parentId: e.target.value })}
          >
            <option value="">No Parent</option>
            {parents
              .filter((p: ParentCategory) => p._id !== id)
              .map((p: ParentCategory) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
          </select>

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
              document.getElementById("edit-category-images")?.click()
            }
          >
            <input
              id="edit-category-images"
              type="file"
              multiple
              accept="image/*"
              hidden
              onChange={(e) => addImages(Array.from(e.target.files || []))}
            />
            <p className="text-sm font-medium">
              Drag & drop images or click to upload
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {existingCount + newImages.length}/{MAX_IMAGES} images
            </p>
          </div>

          {/* EXISTING IMAGES */}
          {category.images?.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-2">Existing Images</p>
              <div className="grid grid-cols-4 gap-3">
                {category.images
                  .filter((img: string) => !removeImages.includes(img))
                  .map((img: string) => (
                    <div
                      key={img}
                      className="relative group border rounded overflow-hidden"
                    >
                      <img src={img} className="h-24 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setRemoveImages((prev) => [...prev, img])
                        }
                        className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* NEW IMAGES */}
          {newImages.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-2">New Images</p>
              <div className="grid grid-cols-4 gap-3">
                {newImages.map((file, i) => (
                  <div
                    key={i}
                    className="relative group border rounded overflow-hidden"
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      className="h-24 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(i)}
                      className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="ghost">Close</Button>
          </DialogClose>
          <Button onClick={() => update.mutate()} disabled={update.isPending}>
            {update.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
