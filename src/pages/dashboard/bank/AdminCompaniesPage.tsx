"use client";

import React from "react";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { useAuth } from "../../../components/auth/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardWrapper from "../../../components/ui/DashboardWrapper";

import CreateBankModal from "./components/CreateBankModal";
import EditBankModal from "./components/EditBankModal";
import ViewBankModal from "./components/ViewBankModal";

import api from "../../../api/index";

const PAGE_SIZE = 10;

export default function AdminBanksPage() {
  const { token } = useAuth();
  const qc = useQueryClient();

  const [tab, setTab] = React.useState<"active" | "disabled">("active");
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");

  const [openCreate, setOpenCreate] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);
  const [openView, setOpenView] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const fetchData = async () =>
    api
      .get(
        `/admin/bank-details?status=${tab}&page=${page}&limit=${PAGE_SIZE}&search=${search}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      .then((r) => r.data);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-banks", tab, page, search],
    queryFn: fetchData,
    enabled: !!token,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, action }: any) =>
      fetch(`/api/admin/bank-details/${id}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action }),
      }).then((r) => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-banks"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/bank-details/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-banks"] }),
  });

  return (
    <DashboardWrapper title="Bank Details">
      {/* SEARCH */}
      <div className="flex justify-end mb-8">
        <div className="flex gap-2 w-full max-w-sm">
          <Input
            placeholder="Search bank accounts..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Button size="sm" onClick={() => setOpenCreate(true)}>
            Add Bank
          </Button>
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-2 mb-4">
        <Button
          variant={tab === "active" ? "default" : "outline"}
          onClick={() => {
            setTab("active");
            setPage(1);
          }}
        >
          Active
        </Button>

        <Button
          variant={tab === "disabled" ? "default" : "outline"}
          onClick={() => {
            setTab("disabled");
            setPage(1);
          }}
        >
          Disabled
        </Button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded border overflow-hidden">
        <table className="w-full">
          <thead className="bg-yellow-100">
            <tr className="border-b text-left bg-yellow-100">
              <th className="p-3">Bank</th>
              <th className="p-3">Account Holder</th>
              <th className="p-3">Account Number</th>
              <th className="p-3">IFSC</th>
              {/* <th className="p-3">Company</th> */}
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={7} className="p-6">
                  Loading...
                </td>
              </tr>
            )}

            {data?.results?.map((b: any) => (
              <tr key={b._id} className="border-b">
                <td className="p-3">{b.bankName}</td>
                <td className="p-3">{b.accountHolderName}</td>
                <td className="p-3">{b.accountNumber}</td>
                <td className="p-3">{b.ifsc}</td>
                {/* <td className="p-3">{b.companyId?.name ?? "—"}</td> */}

                <td className="p-3 capitalize">{b.status}</td>

                <td className="p-3 text-right">
                  <div className="flex gap-2 justify-end">

                    {b.status === "active" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          statusMutation.mutate({
                            id: b._id,
                            action: "disable",
                          })
                        }
                      >
                        Disable
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() =>
                          statusMutation.mutate({
                            id: b._id,
                            action: "activate",
                          })
                        }
                      >
                        Activate
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (!confirm("Delete bank detail?")) return;
                        deleteMutation.mutate(b._id);
                      }}
                    >
                      Delete
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedId(b._id);
                        setOpenEdit(true);
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedId(b._id);
                        setOpenView(true);
                      }}
                    >
                      View
                    </Button>

                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* PAGINATION */}
        <div className="p-4 flex justify-between">
          <span>
            Page {data?.page} of {Math.ceil((data?.total || 0) / PAGE_SIZE)}
          </span>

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

      {/* MODALS */}
      <CreateBankModal
        open={openCreate}
        onOpenChange={setOpenCreate}
        onCreated={() => qc.invalidateQueries({ queryKey: ["admin-banks"] })}
      />

      <EditBankModal
        open={openEdit}
        onOpenChange={setOpenEdit}
        bankId={selectedId || ''}
        onUpdated={() => qc.invalidateQueries({ queryKey: ["admin-banks"] })}
      />

      <ViewBankModal
        open={openView}
        onOpenChange={setOpenView}
        bankId={selectedId || ''}
      />
    </DashboardWrapper>
  );
}
