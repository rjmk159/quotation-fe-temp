import React from "react";
import { Button } from "../../components/ui/button";
import { useLocation } from "wouter";
import AuthHeader from "../../components/ui/AuthHeader";

export default function ApprovalPending() {
  const [, navigate] = useLocation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <AuthHeader title="Approval Pending" subtitle="Your account is under review" linkText="Back to Sign In" linkHref="/login" />

      <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-md text-center">
        <p className="text-sm text-muted-foreground mb-4">
          Your account has been created but is awaiting admin approval. You will be notified when approved.
        </p>

        <Button className="w-full" onClick={() => navigate("/login")}>Back to Login</Button>
      </div>
    </div>
  );
}
