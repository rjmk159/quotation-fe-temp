import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import CreateUserModal from "./Components/CreateUserModal";

import ViewUserModal from "./Components/ViewUserModal";
import EditUserModal from "./Components/EditUserModal";
import { useAuth } from "../../../components/auth/AuthContext";
import DashboardWrapper from "../../../components/ui/DashboardWrapper";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";

type User = {
  _id: string;
  name: string;
  email: string;
  officeId?: string;
  phone?: string;
  isApproved: boolean;
  revoked?: boolean;
  createdAt?: string;
};

const PAGE_SIZE = 10;

function fetchUsers({
  token,
  status,
  page,
  limit,
  search,
}: {
  token: string | null;
  status: "pending" | "approved" | "revoked";
  page: number;
  limit: number;
  search?: string;
}) {
  const params = new URLSearchParams();
  params.set("status", status);
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (search) params.set("search", search);

  return fetch(`/api/admin/users?${params.toString()}`, {
    headers: { Authorization: token ? `Bearer ${token}` : "" },
  }).then((r) => {
    if (!r.ok) throw new Error("Failed to fetch users");
    return r.json();
  });
}

export default function AdminUsersPage() {
  const { token } = useAuth();
  const userId = JSON.parse(localStorage.getItem("auth_user") || "{}")?.id;

  const [tab, setTab] = React.useState<"pending" | "approved" | "revoked">(
    "pending"
  );
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [openCreate, setOpenCreate] = React.useState(false);

  const [openEdit, setOpenEdit] = React.useState(false);
  const [openView, setOpenView] = React.useState(false);
  const [selectedUserId, setSelectedUserId] = React.useState<string | null>(
    null
  );

  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-users", tab, page, search],
    queryFn: () =>
      fetchUsers({
        token,
        status: tab,
        page,
        limit: PAGE_SIZE,
        search,
      }),
    enabled: !!token,
    // keepPreviousData: true
  });

  // Mutations: approve/revoke/delete
  const actionMutation = useMutation({
    mutationFn: (payload: { id: string; action: "approve" | "revoke" }) => {
      return fetch(`/api/admin/users/${payload.id}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ action: payload.action }),
      }).then((r) => {
        if (!r.ok) throw new Error("Action failed");
        return r.json();
      });
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then((r) => {
        if (!r.ok) throw new Error("Delete failed");
        return r.json();
      }),
    onSuccess() {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });
  return (
    <DashboardWrapper title="Users">
      <div className="flex items-center justify-end mb-8">
        <div className="flex items-center gap-2 w-full max-w-sm">
          <Input
            placeholder="Search users by name or email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Button size="sm" onClick={() => setOpenCreate(true)}>
            Create New User
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <nav className="flex gap-2">
          <Button
            variant={tab === "pending" ? "default" : "outline"}
            onClick={() => {
              setTab("pending");
              setPage(1);
            }}
          >
            Pending
          </Button>

          <Button
            variant={tab === "approved" ? "default" : "outline"}
            onClick={() => {
              setTab("approved");
              setPage(1);
            }}
          >
            Approved
          </Button>
          <Button
            variant={tab === "revoked" ? "default" : "outline"}
            onClick={() => {
              setTab("revoked");
              setPage(1);
            }}
          >
            Revoked
          </Button>
        </nav>
      </div>

      <div className="bg-white rounded border">
        <table className="w-full text-left">
          <thead className="bg-yellow-100">
            <tr className="border-b">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Office</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td className="p-6" colSpan={5}>
                  Loading...
                </td>
              </tr>
            )}

            {isError && (
              <tr>
                <td className="p-6" colSpan={5}>
                  Error loading users
                </td>
              </tr>
            )}

            {data?.users?.length === 0 && (
              <tr>
                <td className="p-6" colSpan={5}>
                  No users
                </td>
              </tr>
            )}

            {data?.users
              ?.filter((el: any) => el._id !== userId)
              .map((user: User) => (
                <tr key={user._id} className="border-b">
                  <td className="p-3">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(user.createdAt || "").toLocaleString()}
                    </div>
                  </td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">{user.officeId}</td>
                  <td className="p-3">{user.phone}</td>
                  <td className="p-3">
                    {user.revoked ? (
                      <span className="text-sm text-red-600">Revoked</span>
                    ) : user.isApproved ? (
                      <span className="text-sm text-green-600">Approved</span>
                    ) : (
                      <span className="text-sm text-yellow-600">Pending</span>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2 text-right justify-end">
                      {!user.isApproved && (
                        <Button
                          onClick={() =>
                            actionMutation.mutate({
                              id: user._id,
                              action: "approve",
                            })
                          }
                          size="sm"
                        >
                          {user.revoked ? "Re-Grant" : "Approve"}
                        </Button>
                      )}

                      {!user.revoked && (
                        <Button
                          onClick={() =>
                            actionMutation.mutate({
                              id: user._id,
                              action: "revoke",
                            })
                          }
                          variant="destructive"
                          size="sm"
                        >
                          Revoke
                        </Button>
                      )}

                      <Button
                        onClick={() => {
                          if (
                            !confirm(
                              "Delete this user? This action is permanent."
                            )
                          )
                            return;
                          deleteMutation.mutate(user._id);
                        }}
                        variant="outline"
                        size="sm"
                      >
                        Delete
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedUserId(user._id);
                          setOpenView(true);
                        }}
                      >
                        View
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedUserId(user._id);
                          setOpenEdit(true);
                        }}
                      >
                        Edit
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
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              size="sm"
            >
              Prev
            </Button>
            <Button
              onClick={() =>
                setPage((p) =>
                  p < Math.ceil((data?.total || 0) / PAGE_SIZE) ? p + 1 : p
                )
              }
              disabled={page >= Math.ceil((data?.total || 0) / PAGE_SIZE)}
              size="sm"
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <CreateUserModal
        open={openCreate}
        onOpenChange={setOpenCreate}
        onCreated={() => {
          setOpenCreate(false);
          qc.invalidateQueries({ queryKey: ["admin-users"] });
        }}
      />
      <ViewUserModal
        open={openView}
        onOpenChange={setOpenView}
        userId={selectedUserId}
      />

      <EditUserModal
        open={openEdit}
        onOpenChange={setOpenEdit}
        userId={selectedUserId}
        onUpdated={() => qc.invalidateQueries({ queryKey: ["admin-users"] })}
      />
    </DashboardWrapper>
  );
}
