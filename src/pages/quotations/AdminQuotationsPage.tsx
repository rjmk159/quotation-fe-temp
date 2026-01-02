"use client";

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import DashboardWrapper from "../../components/ui/DashboardWrapper";
import { DatePicker } from "../../components/ui/date-picker";
import { navigate } from "wouter/use-hash-location";
import api from "../../api/index";
import { useAuth } from "../../components/auth/AuthContext";
import { Badge } from "../../components/ui/badge";
import { RefreshCwIcon } from "lucide-react";

const PAGE_SIZE = 10;

function fetchQuotations({ token, page, limit, search, startDate, endDate }: {
  token: string | null;
  page: number;
  limit: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (search) params.set("search", search);
  if (startDate) params.set("startDate", startDate);
  if (endDate) params.set("endDate", endDate);
  return api.get(`/quotations?${params.toString()}`, {
    headers: { Authorization: token ? `Bearer ${token}` : "" },
  }).then((r) => {
    return r.data;
  });
}

export default function AdminQuotationsPage() {
  const { token, userDetails } = useAuth();
  const qc = useQueryClient();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [startDate, setStartDate] = React.useState<string>("");
  const [endDate, setEndDate] = React.useState<string>("");


  const { data, isLoading } = useQuery({
    queryKey: ["admin-quotations", page, search, startDate, endDate],
    queryFn: () =>
      fetchQuotations({
        token,
        page,
        limit: PAGE_SIZE,
        search,
        startDate,
        endDate,
      }),
    enabled: !!token,
    refetchOnMount: true,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/quotations/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => {
        return r.data;
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-quotations"] }),
  });

  return (
    <DashboardWrapper title="Quotations">
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2 w-full max-w-xl">
          <Input
            placeholder="Search by client, email, subject..."
            value={search}
            className="min-w-96"
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <DatePicker
            value={startDate ? new Date(startDate) : null}
            onChange={(d) => {
              setStartDate(d ? d.toISOString().slice(0, 10) : "");
              setPage(1);
            }}
            placeholder="Start Date"
          />
          <DatePicker
            value={endDate ? new Date(endDate) : null}
            onChange={(d) => {
              setEndDate(d ? d.toISOString().slice(0, 10) : "");
              setPage(1);
            }}
            placeholder="End Date"
          />
          <Button variant="secondary" onClick={() => {
            qc.invalidateQueries({ queryKey: ["admin-quotations"] });
          }}>
            <RefreshCwIcon className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="bg-white rounded border">
        <table className="w-full text-left">
          <thead className="bg-yellow-100">
            <tr className="border-b">
              <th className="p-3">Client</th>
              <th className="p-3">Date</th>
              <th className="p-3">Created By</th>
              <th className="p-3">Updated By</th>
              <th className="p-3">Last Update</th>
              <th className="">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td className="p-6" colSpan={6}>
                  Loading...
                </td>
              </tr>
            )}

            {data?.data?.length === 0 && (
              <tr>
                <td className="p-6" colSpan={6}>
                  No quotations
                </td>
              </tr>
            )}

            {data?.data?.map((q: any) => (
              <tr key={q._id} className="border-b">
                <td className="p-3">
                  <div className="font-medium">{q.clientName || "—"}</div>
                  <div className="text-xs text-muted-foreground">
                    {q.clientEmail}
                  </div>
                </td>
                <td className="p-3">{new Date(q.createdAt).toLocaleDateString()}</td>
                <td className="p-3">
                  {q?.createdByName || q?.createdByEmail || "— "}
                  {q?.createdBy === JSON.parse(userDetails || "{}")?.id && <Badge variant="secondary">You</Badge>}
                </td>
                <td className="p-3">
                  {q?.updatedByName || q?.updatedByEmail || "— "}
                </td>
                <td className="p-3">
                  {new Date(q.updatedAt || q.createdAt).toLocaleString()}
                </td>
                <td className="p-3">
                  <Badge variant={q.status === "draft" ? "secondary" : "outline"}>
                    {q.status.charAt(0).toUpperCase() + q.status.slice(1)}
                  </Badge>
                </td>
                <td className="p-3 text-right">
                  <div className="flex gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigate(`/quotations/${q._id}/page/${page}`);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (!confirm("Delete quotation?")) return;
                        deleteMutation.mutate(q._id);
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
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= Math.ceil((data?.total || 0) / PAGE_SIZE)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </DashboardWrapper>
  );
}
