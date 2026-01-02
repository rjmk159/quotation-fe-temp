"use client";

import { useState } from "react";
import api from "../../../api/index";
import { toast } from "../../../hooks/use-toast";
import DashboardWrapper from "../../../components/ui/DashboardWrapper";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";



export default function ChangePasswordPage() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const err: any = {};

    if (!form.currentPassword) err.currentPassword = "Current password is required";
    if (!form.newPassword || form.newPassword.length < 6)
      err.newPassword = "New password must be at least 6 characters";
    if (form.newPassword !== form.confirmPassword)
      err.confirmPassword = "Passwords do not match";

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const res = await api.post("/users/change-password", {
        ...form,
      });

      const data = await res.data;
      setLoading(false);

      if (data.success) {
        toast({
          title: "Success",
          description: data.message || "Password changed successfully",
        });
        setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to change password",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred. Please try again.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  return (
    <DashboardWrapper title="Change Password">
      <div className="max-w-xl space-y-5">
        {/* OLD PASSWORD */}
        <div>
          <Label className="text-sm font-medium">Current Password</Label>
          <Input
            type="password"
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            placeholder="Current password"
            error={errors.currentPassword}
          />
        </div>

        {/* NEW PASSWORD */}
        <div>
          <Label className="text-sm font-medium">New Password</Label>
          <Input
            type="password"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            placeholder="New password"
            error={errors.newPassword}
          />
        </div>

        {/* CONFIRM */}
        <div>
          <Label className="text-sm font-medium">Confirm Password</Label>
          <Input
            type="password"
            value={form.confirmPassword}
            onChange={(e) =>
              setForm({ ...form, confirmPassword: e.target.value })
            }
            placeholder="Confirm password"
            error={errors.confirmPassword}
          />
        </div>

        <Button
          className="w-full mt-4"
          disabled={loading}
          onClick={handleSubmit}
        >
          {loading ? "Updating..." : "Update Password"}
        </Button>
      </div>
    </DashboardWrapper>
  );
}
