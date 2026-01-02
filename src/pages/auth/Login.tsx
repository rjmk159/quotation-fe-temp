import React, { useEffect, useState } from "react";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useToast } from "../../hooks/use-toast";
import api from "../../api/index";
import { Link, useLocation } from "wouter";
import AuthHeader from "../../components/ui/AuthHeader";
import { useAuth } from "../../components/auth/AuthContext";

type LoginForm = {
  email: string;
  password: string;
};

export default function Login() {
  const [, navigate] = useLocation();
  const { login, token } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState<LoginForm>({ email: "", password: "" });
  const [errors, setErrors] = useState<
    Partial<Record<keyof LoginForm, string>>
  >({});
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const e: Partial<Record<keyof LoginForm, string>> = {};
    if (!form.email) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email";
    if (!form.password || form.password.length < 6)
      e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      toast({
        title: "Welcome",
        description: res.data?.message || "Logged in",
      });
      // backend can return status => "pending_verification" | "pending_approval" | "active"
      const status = res.data?.status;
      if (status === "pending_approval")
        return navigate(res.data?.redirect || "/approval-pending");
      // store token if provided

      login(res.data);

      navigate(res.data?.redirect || "/dashboard");
    } catch (err: any) {
      toast({
        title: "Login failed",
        description: err?.response?.data?.message || "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
    if (token) {
      navigate("#/");
    }
  }, [token, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <AuthHeader
        title="Welcome Back"
        subtitle="Sign in to your account"
        linkText="Don’t have an account? Sign Up"
        linkHref="/register"
      />

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-md"
      >
        <Input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <div className="mt-3">
          <Input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
        </div>

        <div className="mt-2 flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="mt-6 w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </Button>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Don’t have an account?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Sign Up
          </Link>
        </p>
      </form>
    </div>
  );
}
