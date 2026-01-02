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
interface CreateUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

export default function CreateUserModal({
  open,
  onOpenChange,
  onCreated,
}: CreateUserModalProps) {
  const { token } = useAuth();

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    officeId: "",
    password: "",
    phone: "",
    isApproved: false,
  });

  const [errors, setErrors] = React.useState<{
    name?: string;
    email?: string;
    password?: string;
    phone?: string;
    api?: string;
  }>({});

  // ---------------------------------------------------------------------------
  // VALIDATION RULES
  // ---------------------------------------------------------------------------
  const validate = () => {
    const newErrors: {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
    } = {};

    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!form.password.trim()) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (!form.phone) newErrors.phone = "Phone is required";
    else if (!/^\d{10}$/.test(form.phone))
      newErrors.phone = "Enter a valid phone number (10 digits)";

    return newErrors;
  };

  // ---------------------------------------------------------------------------
  // SUBMIT HANDLER
  // ---------------------------------------------------------------------------
  const createUser = useMutation({
    mutationFn: () => {
      return fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(form),
      }).then(async (r) => {
        if (!r.ok) {
          const err = await r.json().catch(() => ({}));
          throw new Error(err.message || "Failed to create user");
        }
        return r.json();
      });
    },
    onError: (err) => {
      setErrors({ api: err?.message || "Something went wrong" });
    },
    onSuccess: () => {
      onCreated?.();
      onOpenChange(false);
      setForm({
        name: "",
        email: "",
        officeId: "",
        password: "",
        phone: "",
        isApproved: false,
      });
      setErrors({});
    },
  });

  const handleSubmit = () => {
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    createUser.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New User</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 mt-2">
          {/* API ERROR */}
          {errors.api && <p className="text-red-500 text-sm">{errors.api}</p>}

          {/* NAME */}
          <div>
            <Input
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <Input
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* OFFICE ID */}
          <div>
            <Input
              placeholder="Office ID (optional)"
              value={form.officeId}
              onChange={(e) => setForm({ ...form, officeId: e.target.value })}
            />
          </div>

          {/* PASSWORD */}
          <div>
            <Input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password}</p>
            )}
          </div>
          {/* PHONE */}
          <div>
            <Input
              placeholder="Phone"
              type="phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
            )}
          </div>

          {/* CHECKBOX */}
          <div className="flex gap-2 items-center">
            <input
              id="approved"
              type="checkbox"
              checked={form.isApproved}
              onChange={(e) =>
                setForm({ ...form, isApproved: e.target.checked })
              }
            />
            <label htmlFor="approved">Mark as approved</label>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>

          <Button onClick={handleSubmit} disabled={createUser.isPending}>
            {createUser.isPending ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
