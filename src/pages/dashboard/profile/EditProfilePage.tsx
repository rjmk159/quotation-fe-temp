"use client";

import { useEffect, useState } from "react";
import { useLocation } from "wouter";

import api from "../../../api/index";
import { toast } from "../../../hooks/use-toast";
import DashboardWrapper from "../../../components/ui/DashboardWrapper";
import { Label } from "../../../components/ui/label";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";

export default function EditProfilePage() {
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    officeId: "",
    image: "",
  });

  const [errors, setErrors] = useState<any>({});

  // Load user from localStorage
  useEffect(() => {
    const u = localStorage.getItem("auth_user");
    if (u) {
      const parsed = JSON.parse(u);
      setForm({
        name: parsed.name || "",
        email: parsed.email || "",
        phone: parsed.phone || "",
        officeId: parsed.officeId || "",
        image: parsed.image || "",
      });
    }
  }, []);

  const validate = () => {
    const err: any = {};

    if (!form.name || form.name.length < 3)
      err.name = "Name must be at least 3 characters";
    if (!form.email || !form.email.includes("@"))
      err.email = "Invalid email address";
    if (!form.phone || form.phone.length < 10)
      err.phone = "Phone number must be valid";
    if (!form.officeId) err.officeId = "Office ID is required";

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleImageChange = (e: any) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => setForm({ ...form, image: reader.result as string });
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    try {
      if (!validate()) return;

      setLoading(true);
      const res = await api.put("/users/profile", {
        ...form,
      });
      setLoading(false);
      toast({
        title: "Success",
        description: res.data?.message || "Profile updated successfully.",
        variant: "default",
      });
      // Update localStorage
      const updatedUser = { ...JSON.parse(localStorage.getItem("auth_user") || "{}"), ...form };
      localStorage.setItem("auth_user", JSON.stringify(updatedUser));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }
  };

  return (
    <DashboardWrapper title="Edit Profile">
      <div className="max-w-xl rounded-xl shadow-sm space-y-5">
        {/* IMAGE UPLOAD */}
        {/* <div className="flex flex-col items-center space-y-3">
          {form.image ? (
            <img
              src={form.image}
              className="w-24 h-24 rounded-full object-cover border"
            />
          ) : (
            <Avatar className="w-24 h-24">
              <AvatarFallback className="bg-white">
                {form.name[0]}
              </AvatarFallback>
            </Avatar>
          )}
          <Input type="file" onChange={handleImageChange} />
        </div> */}

        {/* NAME */}
        <div>
          <Label htmlFor="clientName">Full Name</Label>

          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full name"
            error={errors.name}
          />
        </div>

        {/* EMAIL */}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            type="email"
            value={form.email}
            placeholder="Email"
            disabled
            error={errors.email}
          />
        </div>

        {/* PHONE */}
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone number"
            error={errors.phone}
          />
        </div>

        {/* OFFICE ID */}
        <div>
          <Label htmlFor="officeId">Office ID</Label>
          <Input
            value={form.officeId}
            onChange={(e) => setForm({ ...form, officeId: e.target.value })}
            placeholder="Office ID"
            error={errors.officeId}
          />
        </div>

        <Button
          className="w-full mt-4"
          disabled={loading}
          onClick={handleSubmit}
        >
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </DashboardWrapper>
  );
}
