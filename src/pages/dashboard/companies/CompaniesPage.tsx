// follows EXACT imports pattern you already used

import React from "react";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { useAuth } from "../../../components/auth/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import CreateCompanyModal from "./Components/CreateCompanyModal"; // same folder pattern
import api from "../../../api/index";
import EditCompanyModal from "./Components/EditCompanyModal";
import ViewCompanyModal from "./Components/ViewCompanyModal";
import DashboardWrapper from "../../../components/ui/DashboardWrapper";

const PAGE_SIZE = 10;

export default function AdminCompaniesPage() {
  const { token } = useAuth();
  const qc = useQueryClient();

  const [tab, setTab] = React.useState<"active" | "disabled">("active");
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [openCreate, setOpenCreate] = React.useState(false);

  const [openEdit, setOpenEdit] = React.useState(false);
  const [companyId, setCompanyId] = React.useState<string | null>(null);

  const [openView, setOpenView] = React.useState(false);

  const fetchCompanies = async () =>
    await api
      .get(
        `/admin/companies?status=${tab}&page=${page}&limit=${PAGE_SIZE}&search=${search}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then((r) => r.data);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-companies", tab, page, search],
    queryFn: fetchCompanies,
    enabled: !!token,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, action }: any) =>
      fetch(`/api/admin/companies/${id}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action }),
      }).then((r) => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-companies"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/companies/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-companies"] }),
  });

  return (
    <DashboardWrapper title="Companies">
      {/* SEARCH + CREATE */}
      <div className="flex justify-end mb-8">
        <div className="flex gap-2 w-full max-w-sm">
          <Input
            placeholder="Search companies..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Button size={"sm"} onClick={() => setOpenCreate(true)}>
            Add Company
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
            <tr className="border-b">
              <th className="p-3">Logo</th>
              <th className="p-3">Name</th>
              <th className="p-3">Industry</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td className="p-6" colSpan={7}>
                  Loading...
                </td>
              </tr>
            )}

            {data?.companies?.map((c: any) => (
              <tr key={c._id} className="border-b">
                <td className="p-3">
                  {c.logo ? (
                    <img
                      src={c.logo}
                      className="h-10 w-10 rounded object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 bg-gray-200 rounded" />
                  )}
                </td>

                <td className="p-3">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs opacity-60">{c.address}</div>
                </td>

                <td className="p-3">{c.industry}</td>
                <td className="p-3">{c.contactEmail}</td>
                <td className="p-3">{c.phone}</td>

                <td className="p-3 capitalize">{c.status}</td>

                <td className="p-3 text-right">
                  <div className="flex gap-2 justify-end">
                    {c.status === "active" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          statusMutation.mutate({
                            id: c._id,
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
                            id: c._id,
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
                        if (!confirm("Delete this company?")) return;
                        deleteMutation.mutate(c._id);
                      }}
                    >
                      Delete
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setCompanyId(c._id);
                        setOpenEdit(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCompanyId(c._id);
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

      {/* CREATE COMPANY MODAL */}
      <CreateCompanyModal
        open={openCreate}
        onOpenChange={setOpenCreate}
        onCreated={() =>
          qc.invalidateQueries({ queryKey: ["admin-companies"] })
        }
      />
      <EditCompanyModal
        open={openEdit}
        onOpenChange={setOpenEdit}
        companyId={companyId}
        onUpdated={() =>
          qc.invalidateQueries({ queryKey: ["admin-companies"] })
        }
      />
      <ViewCompanyModal
        open={openView}
        onOpenChange={setOpenView}
        companyId={companyId}
      />
    </DashboardWrapper>
  );
}
