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
import api from "../../../../api/index";
import { useMutation } from "@tanstack/react-query";
import { toast } from "../../../../hooks/use-toast";
import { Upload, FileText, X, Download } from "lucide-react";

interface BulkImportCategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

export default function BulkImportCategoryModal({
  open,
  onOpenChange,
  onComplete,
}: BulkImportCategoryModalProps) {
  const [file, setFile] = React.useState<File | null>(null);
  const [dragActive, setDragActive] = React.useState(false);

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Please select a CSV file");

      const form = new FormData();
      form.append("file", file);

      const res = await api.post(
        "admin/categories/bulk/import",
        form
      );

      if (!res.data) throw new Error("Bulk import failed");
      return res.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Import Successful",
        description: `${data.inserted} categories imported successfully.`,
      });
      onComplete?.();
      setFile(null);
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

  const handleDownload = async () => {
    const res = await api.get(
      "/admin/categories/bulk/sample",
      { responseType: "blob" }
    );

    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_categories.csv";
    a.click();
    a.remove();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f?.name.endsWith(".csv")) setFile(f);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Bulk Import Categories</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* INFO */}
          <div className="text-sm text-gray-600 bg-gray-50 border rounded-lg p-4">
            Upload a CSV file to import multiple categories at once.
            Make sure it follows the correct format.
          </div>

          {/* DROPZONE */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            onClick={() =>
              document.getElementById("bulk-category-csv")?.click()
            }
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition
              ${
                dragActive
                  ? "border-yellow-500 bg-yellow-50"
                  : "border-gray-300"
              }`}
          >
            <input
              id="bulk-category-csv"
              type="file"
              accept=".csv"
              hidden
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
            />

            <Upload className="mx-auto mb-2 text-gray-400" />

            <p className="text-sm font-medium">
              Drag & drop CSV file here or click to browse
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Only .csv files are supported
            </p>
          </div>

          {/* FILE PREVIEW */}
          {file && (
            <div className="flex items-center justify-between border rounded-lg p-3 bg-gray-50">
              <div className="flex items-center gap-3">
                <FileText className="text-gray-500" />
                <div>
                  <p className="text-sm font-medium">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => setFile(null)}
                className="text-gray-500 hover:text-red-600"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* SAMPLE DOWNLOAD */}
          <Button
            variant="outline"
            onClick={handleDownload}
            className="flex gap-2"
          >
            <Download size={16} />
            Download Sample CSV
          </Button>
        </div>

        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>

          <Button
            onClick={() => uploadMutation.mutate()}
            disabled={uploadMutation.isPending || !file}
          >
            {uploadMutation.isPending
              ? "Uploading..."
              : "Upload CSV"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
