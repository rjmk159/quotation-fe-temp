import React, { useState } from "react";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useToast } from "../../hooks/use-toast";
import api from "../../api/index";
import { Link, useLocation } from "wouter";
import AuthHeader from "../../components/ui/AuthHeader";

export default function ForgotPassword() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [email, setEmail] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validateEmail = (): boolean => {
    if (!email) {
      setErrors({ email: "Email is required" });
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrors({ email: "Enter a valid email" });
      return false;
    }
    setErrors({});
    return true;
  };

  const sendLink = async (ev?: React.FormEvent) => {
    ev?.preventDefault();
    if (!validateEmail()) return;
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot", { email });
      toast({ title: "Link sent", description: `${res.data.message}` });
      navigate(res.data.resetURL); // TODO: For testing purposes
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.response?.data?.message || "Could not send Link",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <AuthHeader
        title="Forgot Password"
        subtitle="Reset using OTP sent to your email"
        linkText="Back to Sign In"
        linkHref="/login"
      />

      <form
        className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-md"
        onSubmit={sendLink}
      >
        <>
          <Input
            name="email"
            placeholder="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors({ ...errors, email: "" });
            }}
            error={errors.email}
          />
          <Button type="submit" className="mt-6 w-full" disabled={loading}>
            {loading ? "Sending..." : "Send Link"}
          </Button>
        </>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Remembered your password?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}
