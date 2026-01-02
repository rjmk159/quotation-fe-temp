// src/pages/ResetPassword.tsx
import { useEffect, useState } from "react";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useToast } from "../../hooks/use-toast";
import { useLocation, useSearch } from "wouter";

export default function ResetPassword() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  //   const location = useLocation();
  const searchParams = useSearch();

  const token = new URLSearchParams(searchParams).get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>(
    {}
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      toast({
        title: "Invalid or expired link",
        variant: "destructive",
      });
    }
  }, [token]);

  const validate = () => {
    const newErrors: any = {};

    if (!password.trim()) newErrors.password = "Password is required.";
    else if (password.length < 6)
      newErrors.password = "Password must be 6+ characters.";

    if (confirm !== password) newErrors.confirm = "Passwords do not match.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const res = await fetch(`http://localhost:6060/api/auth/reset/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        toast({
          title: "Password Updated",
          description: "You can now log in with your new password.",
        });

        navigate("/login");
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!token) return null;

  return (
    <div className="min-h-screen flex flex-col p-6">
      <div className="flex flex-col items-center mt-10">
        <div className="w-full max-w-sm bg-card p-6 rounded-xl border shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Reset Password</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                type="password"
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            <div>
              <Input
                type="password"
                placeholder="Confirm password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              {errors.confirm && (
                <p className="text-red-500 text-xs mt-1">{errors.confirm}</p>
              )}
            </div>

            <Button disabled={loading} type="submit" className="w-full">
              {loading ? "Updating..." : "Reset Password"}
            </Button>

            <p
              className="text-center text-sm text-primary cursor-pointer"
              onClick={() => navigate("/login")}
            >
              Back to Login
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
