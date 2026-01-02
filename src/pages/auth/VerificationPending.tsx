import React from "react";
import { Button } from "../../components/ui/button";
import { useLocation } from "wouter";
import { useToast } from "../../hooks/use-toast";
import api from "../../api/index";
import AuthHeader from "../../components/ui/AuthHeader";

export default function VerificationPending() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const handleResend = async () => {
    try {
      await api.post("/auth/resend-otp", {
        /* backend may require email in body; adjust as needed */
      });
      toast({ title: "OTP resent", description: "Check your email/SMS." });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.response?.data?.message || "Could not resend",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <AuthHeader
        title="Verification Pending"
        subtitle="Please verify your email and mobile using the OTP sent"
        linkText="Back to Sign In"
        linkHref="/"
      />

      <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-md text-center">
        <p className="text-sm text-muted-foreground mb-4">
          We sent an OTP to your email and phone. Complete verification to
          continue.
        </p>

        <Button className="w-full" onClick={handleResend}>
          Resend OTP
        </Button>
        <Button
          variant="ghost"
          className="w-full mt-3"
          onClick={() => navigate("/login")}
        >
          Back to Login
        </Button>
      </div>
    </div>
  );
}
