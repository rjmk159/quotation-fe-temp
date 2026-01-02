"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "../../../../components/ui/dialog";
import { Button } from "../../../../components/ui/button";
import { useAuth } from "../../../../components/auth/AuthContext";
import { useQuery } from "@tanstack/react-query";


interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  companyId: string | null;
}

export default function ViewCompanyModal({ open, onOpenChange, companyId }: Props) {
  const { token } = useAuth();

  // Load company
  const { data, isLoading } = useQuery({
    queryKey: ["view-company", companyId],
    queryFn: () =>
      fetch(`/api/admin/companies/${companyId}`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      }).then((r) => r.json()),
    enabled: open && !!companyId,
  });

  const company = data || {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Company Details</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="p-4 text-center">Loading...</div>
        ) : (
          <div className="space-y-6">
            {/* Logo Section */}
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 border rounded overflow-hidden bg-gray-50">
                {company.logo ? (
                  <img
                    src={company.logo}
                    alt="Company Logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-xs text-gray-500 flex items-center justify-center h-full">
                    No Logo
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-xl font-semibold">{company.name}</h2>
                <p className="text-sm text-gray-500">{company.industry}</p>
                <p
                  className={`text-xs font-medium mt-1 ${
                    company.status === "Active"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {company.status}
                </p>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <Detail label="Company Name" value={company.name} />
              <Detail label="Industry Type" value={company.industry} />

              <Detail label="Phone Number" value={company.phone} />
              <Detail label="Contact Email" value={company.contactEmail} />

              <Detail label="Website" value={company.website} />
              <Detail label="GST Number" value={company.gstNumber} />

            </div>

            {/* Full Width Fields */}
            <Detail label="Address" value={company.address} full />

            <Detail label="Description" value={company.description} full />

          </div>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Reusable detail component
const Detail = ({
  label,
  value,
  full = false,
}: {
  label: string;
  value?: string;
  full?: boolean;
}) => (
  <div className={`flex flex-col ${full ? "col-span-2" : ""}`}>
    <span className="text-xs text-gray-500">{label}</span>
    <span className="text-sm font-medium mt-1">
      {value || <span className="text-gray-400">—</span>}
    </span>
  </div>
);
