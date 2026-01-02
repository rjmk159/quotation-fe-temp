import React, { useState } from "react";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useToast } from "../../hooks/use-toast";
import api  from "../../api/index";
import { Link, useLocation } from "wouter";
import AuthHeader from "../../components/ui/AuthHeader";

type Form = {
  name: string;
  email: string;
  phone: string;
  officeId: string;
  password: string;
};

export default function Register() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<Form>({
    name: "",
    email: "",
    phone: "",
    officeId: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});

  const validate = (): boolean => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (!form.name || form.name.trim().length < 3 || form.name.trim().length > 40)
      e.name = "Full name must be between 3 and 40 characters";
    if (!form.email) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.phone) e.phone = "Phone is required";
    else if (!/^\d{10}$/.test(form.phone)) e.phone = "Enter a valid phone number (10 digits)";
    if (!form.officeId) e.officeId = "Office ID is required";
    if (!form.password || form.password.length < 6) e.password = "Password must be at least 6 characters";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: "" }));
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post("/auth/register", form);
      toast({
        title: "Registered",
        description: res.data?.message || "Successfully registered",
      });
      navigate(res.data?.redirect);
    } catch (err: any) {
      toast({
        title: "Registration failed",
        description: err?.response?.data?.message || err.message || "Server error",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <AuthHeader
        title="Create your account"
        subtitle="Fill in details to register"
        linkText="Already have an account? Sign In"
        linkHref="/login"
      />

      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-md">
        <Input name="name" placeholder="Full name" value={form.name} onChange={handleChange} error={errors.name} />
        <div className="mt-3">
          <Input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} error={errors.email} />
        </div>
        <div className="mt-3">
          <Input name="phone" placeholder="Phone number" value={form.phone} onChange={handleChange} error={errors.phone} />
        </div>
        <div className="mt-3">
          <Input name="officeId" placeholder="Office ID" value={form.officeId} onChange={handleChange} error={errors.officeId} />
        </div>
        <div className="mt-3">
          <Input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} error={errors.password} />
        </div>

        <Button type="submit" disabled={loading} className="mt-6 w-full">
          {loading ? "Registering..." : "Register"}
        </Button>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/login" className="text-primary hover:underline">Sign In</Link>
        </p>
      </form>
    </div>
  );
}
