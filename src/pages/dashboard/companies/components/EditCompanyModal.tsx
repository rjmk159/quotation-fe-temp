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

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  companyId: string | null;
  onUpdated?: () => void;
}

export default function EditCompanyModal({
  open,
  onOpenChange,
  companyId,
  onUpdated,
}: Props) {
  const { token } = useAuth();

  const [form, setForm] = React.useState<any>({});
  const [errors, setErrors] = React.useState<any>({});

  // RESET form when closing modal
  React.useEffect(() => {
    if (!open) setForm({});
  }, [open]);

  // Load company details
  interface Company {
    id: string;
    name: string;
    logo?: string;
    address: string;
    contactEmail: string;
    phone: string;
    website: string;
    industry: string;
    gstNumber: string;
    description: string;
  }

  const { isLoading, data } = useQuery<Company>({
    queryKey: ["company", companyId],
    queryFn: (): Promise<Company> =>
      api
        .get<Company>(`/admin/companies/${companyId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((r) => r.data),
    enabled: open && !!companyId,
  });

  // Handle successful data fetch
  React.useEffect(() => {
    if (data) {
      setForm(data); // <-- PREFILL CORRECTLY
    }
  }, [data]);

  // LOGO UPLOAD HANDLER
  const handleLogoUpload = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fr = new FileReader();
    fr.onload = () => {
      setForm((f: any) => ({ ...f, logo: fr.result })); // base64 preview
    };
    fr.readAsDataURL(file);
  };

  // UPDATE MUTATION
  const mutation = useMutation({
    mutationFn: () =>
      fetch(`/api/admin/companies/${companyId}`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(form),
      }).then(async (r) => {
        if (!r.ok) throw new Error((await r.json())?.message);
        return r.json();
      }),
    onSuccess: () => {
      onUpdated?.();
      onOpenChange(false);
    },
    onError: (err: any) => setErrors({ api: err.message }),
  });

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Company</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="p-3">Loading...</div>
        ) : (
          <div className="space-y-3">
            {errors.api && <p className="text-red-500">{errors.api}</p>}

            <Input
              placeholder="Company Name"
              value={form.name || ""}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            {/* Logo Upload */}
            <Input type="file" onChange={handleLogoUpload} />

            {form.logo && (
              <img
                src={form.logo}
                className="h-16 w-16 object-cover border rounded"
                alt="Company logo"
              />
            )}

            <Input
              placeholder="Address"
              value={form.address || ""}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />

            <Input
              placeholder="Contact Email"
              value={form.contactEmail || ""}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
            />

            <Input
              placeholder="Phone Number"
              value={form.phone || ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <Input
              placeholder="Website URL"
              value={form.website || ""}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />

            <Input
              placeholder="Industry Type"
              value={form.industry || ""}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
            />

            <Input
              placeholder="GST Number"
              value={form.gstNumber || ""}
              onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
            />

            <textarea
              placeholder="Description"
              rows={3}
              className="w-full border p-2 rounded"
              value={form.description || ""}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>

          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
