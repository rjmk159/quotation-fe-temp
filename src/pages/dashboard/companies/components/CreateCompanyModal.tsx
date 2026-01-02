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
import { useMutation } from "@tanstack/react-query";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated?: () => void;
}

export default function CreateCompanyModal({ open, onOpenChange, onCreated }: Props) {
  const { token } = useAuth();

  const [form, setForm] = React.useState({
    name: "",
    logo: "",
    address: "",
    contactEmail: "",
    phone: "",
    website: "",
    industry: "",
    description: "",
    gstNumber: "",
  });

  const [errors, setErrors] = React.useState<any>({});

  const validate = () => {
    const e: any = {};
    if (!form.name.trim()) e.name = "Company name is required";
    if (form.contactEmail && !/^\S+@\S+\.\S+$/.test(form.contactEmail))
      e.contactEmail = "Invalid email address";
    return e;
  };

  const mutation = useMutation({
    mutationFn: () => {
      return fetch("/api/admin/companies", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(form),
      }).then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).message);
        return r.json();
      });
    },
    onSuccess: () => {
      onCreated?.();
      onOpenChange(false);
      setForm({
        name: "",
        logo: "",
        address: "",
        contactEmail: "",
        phone: "",
        website: "",
        industry: "",
        description: "",
        gstNumber: "",
      });
    },
    onError: (err: any) => {
      setErrors({ api: err.message });
    },
  });

  const handleSubmit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    mutation.mutate();
  };

  const handleLogoUpload = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fr = new FileReader();
    fr.onload = () => setForm((f) => ({ ...f, logo: fr.result as string }));
    fr.readAsDataURL(file);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Create Company</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {errors.api && <p className="text-red-500 text-sm">{errors.api}</p>}

          <Input
            placeholder="Company Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}

          <Input type="file" onChange={handleLogoUpload} />

          <Input
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />

          <Input
            placeholder="Contact Email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
          />
          {errors.contactEmail && (
            <p className="text-xs text-red-500">{errors.contactEmail}</p>
          )}

          <Input
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          <Input
            placeholder="Website URL"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />

          <Input
            placeholder="Industry Type"
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
          />

          <Input
            placeholder="GST Number"
            value={form.gstNumber}
            onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
          />

          <textarea
            placeholder="Description"
            className="w-full border rounded p-2"
            value={form.description}
            rows={3}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>

          <Button onClick={handleSubmit} disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : "Create Company"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
