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

export default function ViewCategoryModal({
  id,
  onClose,
  open,
}: {
  id: string | null;
  onClose: () => void;
  open: boolean;
}) {
  const { token } = useAuth();

  const { data: category, isLoading } = useQuery({
    queryKey: ["category-view", id],
    queryFn: () =>
      fetch(`/api/admin/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
    enabled: !!id,
  });

  if (!id) return null;

  if (isLoading) {
    return (
      <Dialog open={!!id} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <p className="text-center text-sm text-gray-500">
            Loading category…
          </p>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={!!id && open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-lg">
            Category Details
          </DialogTitle>

          {/* STATUS BADGE */}
          <span
            className={`px-3 py-1 text-xs rounded-full font-medium
              ${
                category.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
          >
            {category.isActive ? "Active" : "Disabled"}
          </span>
        </DialogHeader>

        <div className="space-y-6">
          {/* BASIC INFO CARD */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500 font-medium">Name</p>
                <p className="font-semibold">{category.name}</p>
              </div>

              <div>
                <p className="text-gray-500 font-medium">Slug</p>
                <p className="text-gray-600">{category.slug}</p>
              </div>

              <div className="col-span-2">
                <p className="text-gray-500 font-medium">
                  Description
                </p>
                <p className="text-gray-700">
                  {category.description || "—"}
                </p>
              </div>

              <div>
                <p className="text-gray-500 font-medium">
                  Parent Category
                </p>
                <p>
                  {category.parentId?.name || (
                    <span className="text-gray-400">
                      — No Parent
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* IMAGE GALLERY */}
          {category.images?.length > 0 && (
            <div>
              <p className="text-sm font-semibold mb-3 text-gray-600">
                Images
              </p>
              <div className="grid grid-cols-4 gap-4">
                {category.images.map((img: string) => (
                  <div
                    key={img}
                    className="group relative rounded-lg overflow-hidden border bg-white shadow-sm hover:shadow-md transition"
                  >
                    <img
                      src={img}
                      className="h-24 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* META INFO */}
          <div className="border rounded-lg p-4 text-xs text-gray-500 bg-gray-50">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-semibold">Created At</p>
                <p>
                  {new Date(
                    category.createdAt
                  ).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="font-semibold">Updated At</p>
                <p>
                  {new Date(
                    category.updatedAt
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="ghost">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
