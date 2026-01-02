"use client";

import React, { useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../../api/index";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import { useToast } from "../../../hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { set } from "date-fns";
import { setQuotationPage } from "../store/quotationSlice";


type TermRow = {
  percent: number;
  label: string;
};

type WingRow = {
  srNo?: number;
  description?: string;
  area?: number;
};

type Page2Response = {
  terms: TermRow[];
  wings?: WingRow[];
  wingsApproximate?: string;
  wingsNote?: string;
  description3?: string;
};

export default function QuotationPage2() {
  const  params = useParams<{ id: string }>();
  const quotationId = params?.id;
  const { toast } = useToast();
  const qc = useQueryClient();

  // master — to get totalAmount from Page 1
  const { data: master } = useQuery({
    queryKey: ["quotation-master", quotationId],
    enabled: !!quotationId,
    queryFn: async () => {
      const res = await api.get(`/quotations/${quotationId}`);
      return res.data;
    },
  });

  // page 2 data
  const { data: page2, isLoading } = useQuery<Page2Response>({
    queryKey: ["quotation-page2", quotationId],
    enabled: !!quotationId,
    queryFn: async () => {
      const res = await api.get(`/quotations/${quotationId}/page/2`);
      return res.data;
    },
  });

  const [terms, setTerms] = React.useState<TermRow[]>([]);
  const [wings, setWings] = React.useState<WingRow[]>([]);
  const [wingsApproximate, setWingsApproximate] = React.useState("");
  const [wingsNote, setWingsNote] = React.useState("");
  const [description3, setDescription3] = React.useState("");
  const dispatch = useDispatch();
  const state = useSelector((state: any) => state.quotation);
  console.log("Quotation state in Page 2:", state);

  React.useEffect(() => {
    if (!page2) return;

    // Payment terms
    if (page2.terms && page2.terms.length > 0) {
      setTerms(page2.terms);
    } else {
      // Default 3 rows as per requirement (only for NEW / EMPTY)
      setTerms([
        {
          percent: 0,
          label: "advance for confirmation along with purchase order",
        },
        {
          percent: 0,
          label: "payment upon confirmation of shell plan",
        },
        {
          percent: 0,
          label: "payment against performa invoice before individual dispatch",
        },
      ]);
    }

    // Wings table
    setWings(page2.wings || []);

    // Footer rows of table 3
    setWingsApproximate(page2.wingsApproximate || "");
    setWingsNote(page2.wingsNote || "");

    // Description 3
    setDescription3(page2.description3 || "");
    dispatch(setQuotationPage({ page: '2', data: page2 }));
  }, [page2]);

  useEffect(() => {
    // Update redux store on any change
    dispatch(
      setQuotationPage({
        page: '2',
        data: {
          terms,
          wings,
          wingsApproximate,
          wingsNote,
          description3,
        },
      })
    );
  }, [terms, wings, wingsApproximate, wingsNote, description3, dispatch]);

  const totalAmount = master?.totalAmount || 0;
  const totalPercent = terms.reduce((sum, t) => sum + (t.percent || 0), 0);
  const wingsSumTotal = wings.reduce((s, w) => s + (w.area || 0), 0);

  // Save mutation
  const savePage = useMutation({
    mutationFn: async () => {
      await api.patch(`/quotations/${quotationId}/page/2`, {
        terms,
        wings,
        wingsApproximate,
        wingsNote,
        description3,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["quotation-page2"] });
      toast({
        title: "Saved",
        description: "Page 2 has been saved successfully",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error saving Page 2",
        variant: "destructive",
        description: err?.response?.data?.message || err?.message || "Something went wrong",
      });
    },
  });

  if (!quotationId) {
    return <div className="p-4 text-sm text-red-500">Missing quotation id</div>;
  }

  if (isLoading && !page2) {
    return <div className="p-4">Loading Page 2...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Payment & Area</h2>
        <Button
          onClick={() => savePage.mutate()}
          disabled={savePage.isPending}
        >
          {savePage.isPending ? "Saving..." : "Save Page 2"}
        </Button>
      </div>

      {/* Total summary card */}
      <div className="border rounded-lg p-4 bg-white">
        <p className="text-sm">
          <strong>Total Amount (from Page 1):</strong>{" "}
          ₹ {totalAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </p>
        <p className="text-xs text-muted-foreground">
          Payment term amounts below are calculated from this total.
        </p>
      </div>

      {/* Section A: Payment Terms (Table 2) */}
      <PaymentTermsSection
        terms={terms}
        setTerms={setTerms}
        totalAmount={totalAmount}
        totalPercent={totalPercent}
      />

      {/* Section B: Wings Table (Table 3 optional) */}
      <WingsTableSection
        wings={wings}
        setWings={setWings}
        sumTotal={wingsSumTotal}
        approximate={wingsApproximate}
        setApproximate={setWingsApproximate}
        note={wingsNote}
        setNote={setWingsNote}
      />

      {/* Section C: Description 3 */}
      <Description3Section
        value={description3}
        onChange={setDescription3}
      />
    </div>
  );
}

/* ---------------------- Payment Terms Section (Table 2) ---------------------- */

type PaymentTermsProps = {
  terms: TermRow[];
  setTerms: (t: TermRow[]) => void;
  totalAmount: number;
  totalPercent: number;
};

function PaymentTermsSection({
  terms,
  setTerms,
  totalAmount,
  totalPercent,
}: PaymentTermsProps) {
  const addTerm = () => {
    setTerms([
      ...terms,
      { percent: 0, label: "" },
    ]);
  };

  const removeTerm = (index: number) => {
    setTerms(terms.filter((_, i) => i !== index));
  };

  const updateTerm = (index: number, patch: Partial<TermRow>) => {
    const copy = [...terms];
    copy[index] = { ...copy[index], ...patch };
    setTerms(copy);
  };

  const moveTerm = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= terms.length) return;
    const copy = [...terms];
    const [row] = copy.splice(index, 1);
    copy.splice(newIndex, 0, row);
    setTerms(copy);
  };

  return (
    <div className="border rounded-lg p-4 bg-white space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-sm">Table 2 – Payment Terms</h3>
          <p className="text-xs text-muted-foreground">
            Specify percentages and descriptions. Amount is auto-calculated.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={addTerm}>
          Add Term
        </Button>
      </div>

      <div className="space-y-3">
        {terms.map((t, i) => {
          const amount = (totalAmount * (t.percent || 0)) / 100;

          return (
            <div
              key={i}
              className="border rounded p-3 bg-gray-50 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
                {/* % input */}
                <div>
                  <label className="text-xs block mb-1">Percent (%)</label>
                  <Input
                    type="number"
                    value={t.percent}
                    onChange={(e) =>
                      updateTerm(i, { percent: Number(e.target.value) || 0 })
                    }
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="text-xs block mb-1">Amount (₹)</label>
                  <Input
                    disabled
                    value={amount.toFixed(2)}
                  />
                </div>

                {/* Label */}
                <div className="md:col-span-2">
                  <label className="text-xs block mb-1">Description</label>
                  <Textarea
                    rows={2}
                    value={t.label}
                    placeholder={
                      i === 0
                        ? "advance for confirmation along with purchase order"
                        : i === 1
                        ? "payment upon confirmation of shell plan"
                        : i === 2
                        ? "payment against performa invoice before individual dispatch"
                        : "Enter payment term description"
                    }
                    onChange={(e) =>
                      updateTerm(i, { label: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Row actions: resequence + delete */}
              <div className="flex items-center justify-between">
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <span>Row {i + 1}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => moveTerm(i, "up")}
                    disabled={i === 0}
                  >
                    ↑
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => moveTerm(i, "down")}
                    disabled={i === terms.length - 1}
                  >
                    ↓
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeTerm(i)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          );
        })}

        {terms.length === 0 && (
          <div className="text-xs text-muted-foreground">
            No payment terms yet. Click “Add Term” to start.
          </div>
        )}
      </div>

      <div className="text-sm font-medium">
        Total %: {totalPercent}%{" "}
        {totalPercent !== 100 && (
          <span className="text-red-600 text-xs ml-2">
            (Ideally should total 100%)
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------------------- Wings Table Section (Table 3 optional) ---------------------- */

type WingsProps = {
  wings: WingRow[];
  setWings: (w: WingRow[]) => void;
  sumTotal: number;
  approximate: string;
  setApproximate: (s: string) => void;
  note: string;
  setNote: (s: string) => void;
};

function WingsTableSection({
  wings,
  setWings,
  sumTotal,
  approximate,
  setApproximate,
  note,
  setNote,
}: WingsProps) {
  const addRow = () => {
    const nextSrNo =
      wings.length > 0
        ? (wings[wings.length - 1].srNo || wings.length) + 1
        : 1;

    setWings([
      ...wings,
      { srNo: nextSrNo, description: "", area: 0 },
    ]);
  };

  const removeRow = (index: number) => {
    setWings(wings.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, patch: Partial<WingRow>) => {
    const copy = [...wings];
    copy[index] = { ...copy[index], ...patch };
    setWings(copy);
  };

  return (
    <div className="border rounded-lg p-4 bg-white space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-sm">Table 3 – Wings / Area (Optional)</h3>
          <p className="text-xs text-muted-foreground">
            Use this to break down area by wings (optional).
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={addRow}>
          Add Row
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border rounded">
          <thead className="bg-yellow-100">
            <tr>
              <th className="p-2 border w-16 text-center">Sr. No.</th>
              <th className="p-2 border">Description (Wings)</th>
              <th className="p-2 border w-40">Area / Bifurcation</th>
              <th className="p-2 border w-28 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {wings.map((row, i) => (
              <tr key={i}>
                <td className="p-2 border text-center">
                  <Input
                    type="number"
                    value={row.srNo ?? i + 1}
                    onChange={(e) =>
                      updateRow(i, { srNo: Number(e.target.value) || i + 1 })
                    }
                  />
                </td>
                <td className="p-2 border">
                  <Input
                    value={row.description || ""}
                    onChange={(e) =>
                      updateRow(i, { description: e.target.value })
                    }
                  />
                </td>
                <td className="p-2 border">
                  <Input
                    type="number"
                    value={row.area ?? ""}
                    onChange={(e) =>
                      updateRow(i, {
                        area: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                  />
                </td>
                <td className="p-2 border text-right">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeRow(i)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}

            {wings.length === 0 && (
              <tr>
                <td className="p-4 text-xs text-muted-foreground" colSpan={4}>
                  No wings added. Use “Add Row” to optionally define wing areas.
                </td>
              </tr>
            )}

            {/* Sum total row */}
            <tr>
              <td className="p-2 border font-medium" colSpan={2}>
                Sum Total
              </td>
              <td className="p-2 border font-semibold">
                {sumTotal ? sumTotal.toFixed(2) : ""}
              </td>
              <td className="p-2 border" />
            </tr>

            {/* Approximate row */}
            <tr>
              <td className="p-2 border font-medium" colSpan={1}>
                Approximate (optional)
              </td>
              <td className="p-2 border" colSpan={3}>
                <Input
                  value={approximate}
                  onChange={(e) => setApproximate(e.target.value)}
                />
              </td>
            </tr>

            {/* Note row */}
            <tr>
              <td className="p-2 border font-medium" colSpan={1}>
                Note (optional)
              </td>
              <td className="p-2 border" colSpan={3}>
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------------- Description 3 Section ---------------------- */

type Description3Props = {
  value: string;
  onChange: (v: string) => void;
};

function Description3Section({ value, onChange }: Description3Props) {
  return (
    <div className="border rounded-lg p-4 bg-white space-y-2">
      <h3 className="font-medium text-sm">Description 3 (Optional)</h3>
      <p className="text-xs text-muted-foreground">
        Additional description / notes for this quotation page.
      </p>
      <Textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter any additional description if needed..."
      />
    </div>
  );
}
