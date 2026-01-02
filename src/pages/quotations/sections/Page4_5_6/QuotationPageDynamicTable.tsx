"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import api from "../../../../api/index";
import { Button } from "../../../../components/ui/button";
import { useToast } from "../../../../hooks/use-toast";
import DynamicTableManager from "../../components/DynamicTableManager";

/* ------------------------------------------------------------------ */
/* TYPES */
/* ------------------------------------------------------------------ */

interface DynamicTableData {
  title: string;
  headers: string[];
  rows: any[][];
  fileName: string;
}

interface Props {
  pageNo: 4 | 5 | 6;
  pageTitle: string;
  sampleTable?: () => { headers: string[]; rows: any[][] };
}

/* ------------------------------------------------------------------ */
/* QUERY KEY */
/* ------------------------------------------------------------------ */

const pageKey = (quotationId?: string, pageNo?: number) => [
  "quotation",
  quotationId,
  "page",
  pageNo,
];

/* ------------------------------------------------------------------ */
/* COMPONENT */
/* ------------------------------------------------------------------ */

export default function QuotationPageDynamicTable({
  pageNo,
  pageTitle,
  sampleTable,
}: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const params = useParams();
  const quotationId = params?.id;

  const [tableData, setTableData] = useState<DynamicTableData>({
    title: "",
    headers: [],
    rows: [],
    fileName: "",
  });

  /* ---------------- LOAD ---------------- */

  const { data, isLoading } = useQuery({
    queryKey: pageKey(quotationId, pageNo),
    queryFn: async () => {
      const res = await api.get(
        `/quotations/${quotationId}/specifications/page/${pageNo}`
      );
      return res.data;
    },
    enabled: !!quotationId,
  });

  useEffect(() => {
    if (!data) return;
    setTableData(data);
  }, [data]);

  /* ---------------- SAVE ---------------- */

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async () => {
      await api.patch(
        `/quotations/${quotationId}/specifications/page/${pageNo}`,
        tableData
      );
    },
    onSuccess: () => {
      toast({
        title: "Saved",
        description: `${pageTitle} saved successfully`,
      });

      queryClient.invalidateQueries({
        queryKey: pageKey(quotationId, pageNo),
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Save failed",
        variant: "destructive",
      });
    },
  });

  /* ---------------- UPDATE HANDLER ---------------- */

  const updateData = (updates: Partial<Record<string, DynamicTableData>>) => {
    const key = `page${pageNo}`;
    setTableData((prev) => ({
      ...prev,
      ...updates[key],
    }));
  };

  /* ---------------- RENDER ---------------- */

  if (!quotationId) return <div>Invalid quotation</div>;
  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <DynamicTableManager
        title={pageTitle}
        sectionKey={`page${pageNo}`}
        data={{ [`page${pageNo}`]: tableData }}
        updateData={updateData}
        sampleTable={sampleTable}
      />

      <div className="flex justify-end">
        <Button onClick={() => mutateAsync()} disabled={isPending}>
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}
