"use client";

import { useEffect, useState } from "react";
import DashboardWrapper from "../../components/ui/DashboardWrapper";


export default function HomePage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const u = localStorage.getItem("auth_user");
    if (u) setUser(JSON.parse(u));
  }, []);

  return (
    <DashboardWrapper>
      <h1 className="text-2xl font-bold text-gray-800">
        Welcome, {user?.name} 👋
      </h1>
      <p className="text-gray-500 mt-2">
        Manage your quotations, update your profile, and continue your work
        easily.
      </p>
    </DashboardWrapper>
  );
}
