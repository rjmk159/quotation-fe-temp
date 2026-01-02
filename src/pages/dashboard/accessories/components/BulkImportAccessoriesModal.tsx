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
import { useMutation } from "@tanstack/react-query";
import { useToast } from "../../../../hooks/use-toast";
import api from "../../../../api/index";
import { useAuth } from "../../../../components/auth/AuthContext";

export default function BulkImportAccessoriesModal({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: () => void;
}) {

  const { toast } = useToast();
  const [file, setFile] = React.useState<File | null>(null);

  // --- Upload Mutation ---
  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Please select a CSV file");

      const form = new FormData();
      form.append("file", file);

      const res = await api.post("admin/accessories/bulk/import", form);

      if (!res.data) throw new Error("Bulk import failed");
      return res.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Import Successful",
        description: `${data.inserted} rows imported.`,
      });
      onImported();
      onOpenChange(false);
    },
    onError: (err: any) => {
      toast({
        title: "Import Failed",
        variant: "destructive",
        description: err.message,
      });
    },
  });

  // --- Download Sample CSV ---
  const handleDownload = async () => {
    const res = await api.get("/admin/accessories/bulk/sample", {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(res.data);

    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_accessories.csv";
    a.click();
    a.remove();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bulk Import Accessories</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />

          <Button variant="outline" onClick={handleDownload}>
            Download Sample CSV
          </Button>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>

          <Button
            onClick={() => uploadMutation.mutate()}
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? "Uploading..." : "Upload CSV"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
