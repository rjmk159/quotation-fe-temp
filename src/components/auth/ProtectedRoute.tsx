// src/components/auth/ProtectedRoute.tsx
import { Redirect } from "wouter";
import { useAuth } from "./AuthContext";
import { type ReactNode } from "react";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { token, loading } = useAuth();
  if (loading) return <div>Loading.../</div>;

  if (!token) return <Redirect to="/login" />;

  return children;
}
