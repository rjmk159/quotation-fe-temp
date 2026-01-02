"use client";

import React from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import CreateCategoryModal from "./Components/CreateCategoryModal";
import EditCategoryModal from "./Components/EditCategoryModal";
import ViewCategoryModal from "./Components/ViewCategoryModal";
import { useAuth } from "../../../components/auth/AuthContext";
import DashboardWrapper from "../../../components/ui/DashboardWrapper";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import BulkImportCategoryModal from "./components/BulkImportCategoryModal";

const PAGE_SIZE = 20;

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const qc = useQueryClient();

  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [openCreate, setOpenCreate] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);
  const [openView, setOpenView] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-categories", page, search],
    queryFn: () => {
      const qs = new URLSearchParams();
      qs.set("page", String(page));
      qs.set("limit", String(PAGE_SIZE));
      if (search) qs.set("search", search);

      return fetch(`/api/admin/categories?${qs}`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then((r) => r.json());
    },
  });

  const categories = data?.categories || [];

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then(async (res) => {
        if (!res.ok) {
          const e = await res.json().catch(() => ({}));
          throw new Error(e.message || "Delete failed");
        }
      }),
    onSuccess() {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
    },
  });

  const [openImport, setOpenImport] = React.useState(false);
  return (
    <DashboardWrapper title="Category Manager">
      <div className="flex justify-end mb-6 gap-2">
        <div className="w-full max-w-[200px]">
          <Input
            placeholder="Search categories"
            value={search}
            className="w-[200px]"
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Button size="sm" variant="outline" onClick={() => setOpenImport(true)}>
          Bulk Import
        </Button>
        <Button size="sm" onClick={() => setOpenCreate(true)}>
          Add Category
        </Button>
      </div>

      <div className="bg-white rounded border">
        <table className="w-full">
            <thead className="bg-yellow-100">
            <tr className="border-b text-left">
              <th className="p-3">S.No</th>
              <th className="p-3">Name</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Parent</th>
              <th className="p-3">Count</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={6} className="p-6">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading && categories.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6">
                  No categories found
                </td>
              </tr>
            )}

            {categories.map((cat: any, index: number) => (
              <tr key={cat._id} className="border-b">
                <td className="p-3">{(page - 1) * PAGE_SIZE + index + 1}</td>
                <td className="p-3">{cat.name}</td>
                <td className="p-3 text-sm text-gray-500">{cat.slug}</td>
                <td className="p-3">
                  {cat.parent?.name || <span className="text-gray-400">—</span>}
                </td>
                <td className="p-3">{cat.count}</td>
                <td className="p-3">
                  {cat.isActive ? (
                    <span className="text-green-600">Active</span>
                  ) : (
                    <span className="text-red-600">Disabled</span>
                  )}
                </td>

                <td className="p-3">
                  <div className="flex gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedId(cat._id);
                        setOpenView(true);
                      }}
                    >
                      View
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedId(cat._id);
                        setOpenEdit(true);
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (
                          confirm("Delete this category? (Must have count=0)")
                        ) {
                          deleteMutation.mutate(cat._id);
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="p-4 flex justify-between">
          <div>
            Page {data?.page} / {Math.ceil((data?.total || 0) / PAGE_SIZE) || 1}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Prev
            </Button>
            <Button
              size="sm"
              disabled={page >= Math.ceil((data?.total || 0) / PAGE_SIZE)}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <CreateCategoryModal
        open={openCreate}
        onOpenChange={setOpenCreate}
        onCreated={() =>
          qc.invalidateQueries({ queryKey: ["admin-categories"] })
        }
      />

      <EditCategoryModal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        id={selectedId}
      />

      <ViewCategoryModal
        open={openView}
        onClose={() => setOpenView(false)}
        id={selectedId}
      />
      <BulkImportCategoryModal
        open={openImport}
        onOpenChange={setOpenImport}
        onComplete={() => qc.invalidateQueries({ queryKey: ["categories"] })}
      />
    </DashboardWrapper>
  );
}
