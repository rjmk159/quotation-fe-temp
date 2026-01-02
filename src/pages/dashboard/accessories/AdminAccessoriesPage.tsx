"use client";

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import CreateAccessoryModal from "./Components/CreateAccessoryModal";
import EditAccessoryModal from "./Components/EditAccessoryModal";
import ViewAccessoryModal from "./Components/ViewAccessoryModal";
import { useAuth } from "../../../components/auth/AuthContext";
import DashboardWrapper from "../../../components/ui/DashboardWrapper";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import BulkImportAccessoriesModal from "./components/BulkImportAccessoriesModal";
import CategorySelect from "../categories/components/CategorySelect";

const PAGE_SIZE = 10;

type Accessory = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  categoryId?: string;
  categoryName?: string;
  sku?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: { name?: string; email?: string };
  updatedBy?: { name?: string; email?: string };
};

function fetchAccessories({
  token,
  page,
  limit,
  search,
  categoryId,
}: {
  token: string | null;
  page: number;
  limit: number;
  search?: string;
  categoryId?: string;
}) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (search) params.set("search", search);
  if (categoryId) params.set("categoryId", categoryId);

  return fetch(`/api/admin/accessories?${params.toString()}`, {
    headers: { Authorization: token ? `Bearer ${token}` : "" },
  }).then((r) => {
    if (!r.ok) throw new Error("Failed to fetch accessories");
    return r.json();
  });
}

export default function AdminAccessoriesPage() {
  const { token } = useAuth();
  const qc = useQueryClient();

  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("");

  const [openCreate, setOpenCreate] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);
  const [openView, setOpenView] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const [openImport, setOpenImport] = React.useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-accessories", page, search, categoryFilter],
    queryFn: () =>
      fetchAccessories({
        token,
        page,
        limit: PAGE_SIZE,
        search,
        categoryId: categoryFilter,
      }),
    enabled: !!token,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/accessories/${id}`, {
        method: "DELETE",
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then((r) => {
        if (!r.ok) throw new Error("Delete failed");
        return r.json();
      }),
    onSuccess() {
      qc.invalidateQueries({ queryKey: ["admin-accessories"] });
    },
  });

  const accessories: Accessory[] = data?.accessories || [];

  return (
    <DashboardWrapper title="Admin - Accessories">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2 w-full max-w-xl">
          <Input
            placeholder="Search accessories by name/description/category"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <CategorySelect
            value={categoryFilter ? { id: categoryFilter, name: "" } : null}
            onChange={(selected) => {
              if (selected) {
                setCategoryFilter(selected.id);
              } else {
                setCategoryFilter("");
              }
            }}
          />
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setOpenImport(true)}
          >
            Bulk Import
          </Button>
          <Button size="sm" onClick={() => setOpenCreate(true)}>
            Add Accessory
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-yellow-100">
            <tr className="border-b">
              <th className="p-3">Image</th>
              <th className="p-3">Name</th>
              <th className="p-3">Category</th>
              <th className="p-3">SKU</th>
              <th className="p-3">Status</th>
              <th className="p-3">Updated By</th>
              <th className="p-3">Last Updated</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td className="p-6" colSpan={8}>
                  Loading...
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td className="p-6" colSpan={8}>
                  Error loading accessories
                </td>
              </tr>
            )}
            {!isLoading && accessories.length === 0 && (
              <tr>
                <td className="p-6" colSpan={8}>
                  No accessories found
                </td>
              </tr>
            )}

            {accessories.map((a) => (
              <tr key={a._id} className="border-b">
                <td className="p-3">
                  {a.image ? (
                    <img
                      src={a.image}
                      alt={a.name}
                      className="h-10 w-10 rounded object-cover border"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded bg-gray-100" />
                  )}
                </td>
                <td className="p-3">
                  <div className="font-medium">{a.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {a.description?.slice(0, 40)}
                    {a.description && a.description.length > 40 ? "..." : ""}
                  </div>
                </td>
                <td className="p-3">{a.categoryName || a.categoryId || "—"}</td>
                <td className="p-3">{a.sku || "—"}</td>
                <td className="p-3">
                  <span
                    className={
                      a.isActive
                        ? "text-green-600 text-sm"
                        : "text-red-600 text-sm"
                    }
                  >
                    {a.isActive ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="p-3">
                  {a.updatedBy?.name || a.updatedBy?.email || "—"}
                </td>
                <td className="p-3">
                  {a.updatedAt
                    ? new Date(a.updatedAt).toLocaleString()
                    : a.createdAt
                    ? new Date(a.createdAt).toLocaleString()
                    : "—"}
                </td>
                <td className="p-3">
                  <div className="flex gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedId(a._id);
                        setOpenView(true);
                      }}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedId(a._id);
                        setOpenEdit(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (!confirm("Delete accessory?")) return;
                        deleteMutation.mutate(a._id);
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
        <div className="p-4 flex items-center justify-between">
          <div>
            Page {data?.page} of{" "}
            {Math.ceil((data?.total || 0) / PAGE_SIZE) || 1}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              Prev
            </Button>
            <Button
              size="sm"
              onClick={() =>
                setPage((p) =>
                  p < Math.ceil((data?.total || 0) / PAGE_SIZE) ? p + 1 : p
                )
              }
              disabled={page >= Math.ceil((data?.total || 0) / PAGE_SIZE)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateAccessoryModal
        open={openCreate}
        onOpenChange={setOpenCreate}
        onCreated={() =>
          qc.invalidateQueries({ queryKey: ["admin-accessories"] })
        }
      />

      <EditAccessoryModal
        open={openEdit}
        onOpenChange={setOpenEdit}
        accessoryId={selectedId}
        onUpdated={() =>
          qc.invalidateQueries({ queryKey: ["admin-accessories"] })
        }
      />

      <ViewAccessoryModal
        open={openView}
        onOpenChange={setOpenView}
        accessoryId={selectedId}
      />
      <BulkImportAccessoriesModal
        open={openImport}
        onOpenChange={setOpenImport}
        onImported={() =>
          qc.invalidateQueries({ queryKey: ["admin-accessories"] })
        }
      />
    </DashboardWrapper>
  );
}
