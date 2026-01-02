"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter"; // or pass quotationId as prop
import api from "../../../api/index";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import { Button } from "../../../components/ui/button";
import { Calendar } from "../../../components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { addOrdinalSuffix, cn } from "../../../lib/utils";
import { useToast } from "../../../hooks/use-toast";
import { numberToIndianWords } from "../../../lib/utils";
import { set } from "date-fns";
import { setQuotationMaster, setQuotationPage } from "../store/quotationSlice";

type Master = {
  _id: string;
  date: string;
  clientName: string;
  clientAddress?: string;
  clientEmail?: string;
  clientPhone?: string;
  subject: string;
  quotationValidity?: string;
  subtotal?: number;
  igstPercent?: number;
  igstAmount?: number;
  totalAmount?: number;
  totalAmountInWords?: string;
};

type Page1Main = {
  description1?: string;
  description2?: string;
  aluformWeight?: number | null;
  msAccessoriesWeight?: number | null;
  siteEngineerSupervisionSlabs?: number | null;
  siteEngineerSupervisionCount?: number | null;
  designEngineerSupervisionHandoverCount?: number | null;
};

type Page1Item = {
  description?: string;
  unit?: string;
  quantity: number;
  unitRate: number;
  igstPercent: number;
};

type Page1AreaRow = {
  srNo?: number;
  wingDescription?: string;
  area?: number;
};

type Page1Response = {
  main: Page1Main | null;
  items: Page1Item[];
  areaRows: Page1AreaRow[];
};

export default function QuotationPage1General() {
  const params = useParams<{ id: string }>();
  const quotationId = params.id;
  const { toast } = useToast();
  const qc = useQueryClient();
  const dispatch = useDispatch();
  const [localMaster, setLocalMaster] = React.useState<Master | null>(null);
  const [main, setMain] = React.useState<Page1Main>({});
  const [items, setItems] = React.useState<Page1Item[]>([
    { description: "", unit: "", quantity: 1, unitRate: 0, igstPercent: 18 },
  ]);
  const [areaRows, setAreaRows] = React.useState<Page1AreaRow[]>([]);
  const state = useSelector((state: any) => state.quotation);
  console.log("QuotationPage1General state:", state);
  const { data: master } = useQuery<Master>({
    queryKey: ["quotation-master", quotationId],
    enabled: !!quotationId,
    queryFn: async () => {
      const res = await api.get(`/quotations/${quotationId}`);
      return res.data;
    },
  });

  const { data: page1, isLoading } = useQuery<Page1Response>({
    queryKey: ["quotation-page1", quotationId],
    enabled: !!quotationId,
    queryFn: async () => {
      const res = await api.get(`/quotations/${quotationId}/page/1`);
      return res.data;
    },
  });

  React.useEffect(() => {
    if (master) {
      setLocalMaster(master);
      dispatch(setQuotationMaster(master));
    }
  }, [master]);

  React.useEffect(() => {
    if (!page1) return;
    if (page1.main) setMain(page1.main);
    if (page1.items && page1.items.length) setItems(page1.items);
    if (page1.areaRows && page1.areaRows.length) setAreaRows(page1.areaRows);
    dispatch(setQuotationPage({ page: "1", data: page1 }));
  }, [page1]);

  // Derived totals
  const subtotal = items.reduce(
    (sum, it) => sum + (it.quantity || 0) * (it.unitRate || 0),
    0
  );
  const igstPercent =
    items.length === 1
      ? items[0].igstPercent || 0
      : localMaster?.igstPercent || 0;
  const igstAmount = subtotal * (igstPercent / 100);
  const totalAmount = subtotal + igstAmount;
  const totalAmountInWords = numberToIndianWords(totalAmount);

  // Keep summary in local master view
  React.useEffect(() => {
    if (!localMaster) return;
    setLocalMaster((prev) =>
      prev
        ? {
            ...prev,
            subtotal,
            igstPercent,
            igstAmount,
            totalAmount,
            totalAmountInWords,
          }
        : prev
    );
    dispatch(
      setQuotationMaster({
        ...localMaster,
        subtotal,
        igstPercent,
        igstAmount,
        totalAmount,
        totalAmountInWords,
      })
    );
  }, [subtotal, igstPercent, igstAmount, totalAmount, totalAmountInWords]);

  useEffect(() => {

    setLocalMaster(localMaster);
    dispatch(setQuotationMaster(localMaster));
   }, [localMaster]);

  const savePageMutation = useMutation({
    mutationFn: async () => {
      if (!quotationId || !localMaster) return;

      // 1) Update master snapshot

      const objectToSend = {
        date: localMaster.date,
        clientName: localMaster.clientName,
        clientAddress: localMaster.clientAddress,
        clientEmail: localMaster.clientEmail,
        clientPhone: localMaster.clientPhone,
        subject: localMaster.subject,
        quotationValidity: localMaster.quotationValidity,
        subtotal,
        igstPercent,
        igstAmount,
        totalAmount,
        totalAmountInWords,
      };
      await api.patch(`/quotations/${quotationId}`, objectToSend);

      // 2) Update page 1 data
      await api.patch(`/quotations/${quotationId}/page/1`, {
        main,
        items,
        areaRows,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["quotation-master", quotationId] });
      qc.invalidateQueries({ queryKey: ["quotation-page1", quotationId] });
      //

      toast({
        title: "Saved",
        description: "Page 1 has been saved successfully.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error saving",
        variant: "destructive",
        description: err?.message || "Something went wrong",
      });
    },
  });

  if (!quotationId) {
    return <div className="p-4 text-sm text-red-500">Missing quotation ID</div>;
  }

  if (isLoading && !page1) {
    return <div className="p-4">Loading Page 1...</div>;
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Client Details & Quotation</h2>
        <Button
          onClick={() => savePageMutation.mutate()}
          disabled={savePageMutation.isPending}
        >
          {savePageMutation.isPending ? "Saving..." : "Save Page 1"}
        </Button>
      </div>

      <ClientDetailsSection
        master={
          localMaster || { _id: "", date: "", clientName: "", subject: "" }
        }
        onChange={setLocalMaster}
      />

      <SubjectSection master={localMaster} onChange={setLocalMaster} />

      <DescriptionsSection
        clientName={localMaster?.clientName || ""}
        main={main}
        onChange={setMain}
      />

      <PricingSection
        items={items}
        setItems={setItems}
        subtotal={subtotal}
        igstPercent={igstPercent}
        igstAmount={igstAmount}
        totalAmount={totalAmount}
        totalAmountInWords={totalAmountInWords}
      />

      <TechnicalPointersSection main={main} onChange={setMain} />

      {/* Area breakdown is optional; you can expand later */}
    </div>
  );
}

/* ---------------- SUBCOMPONENTS ---------------- */

type ClientDetailsProps = {
  master: Master;
  onChange: (m: Master) => void;
};

function ClientDetailsSection({ master, onChange }: ClientDetailsProps) {
  const [dateOpen, setDateOpen] = React.useState(false);

  const dateValue = master.date ? new Date(master.date) : undefined;

  return (
    <div className="border rounded-lg p-4 space-y-4 bg-white">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <label className="text-xs font-medium mb-1 block">Date</label>
          <Popover open={dateOpen} onOpenChange={setDateOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-between",
                  !dateValue && "text-muted-foreground"
                )}
              >
                {dateValue ? dateValue.toDateString() : "Select date"}
                <CalendarIcon className="w-4 h-4 opacity-70" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="p-0">
              <Calendar
                mode="single"
                selected={dateValue}
                onSelect={(newDate) => {
                  if (!newDate) return;
                  onChange({ ...master, date: newDate.toISOString() });
                  setDateOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium mb-1 block">Client Name</label>
          <Input
            value={master.clientName || ""}
            onChange={(e) =>
              onChange({ ...master, clientName: e.target.value })
            }
          />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Client Email</label>
          <Input
            value={master.clientEmail || ""}
            onChange={(e) =>
              onChange({ ...master, clientEmail: e.target.value })
            }
          />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">
            Client Telephone
          </label>
          <Input
            value={master.clientPhone || ""}
            onChange={(e) =>
              onChange({ ...master, clientPhone: e.target.value })
            }
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-medium mb-1 block">
            Client Address
          </label>
          <Textarea
            rows={2}
            value={master.clientAddress || ""}
            onChange={(e) =>
              onChange({ ...master, clientAddress: e.target.value })
            }
          />
        </div>
      </div>
    </div>
  );
}

type SubjectSectionProps = {
  master: Master | null;
  onChange: (m: Master) => void;
};

function SubjectSection({ master, onChange }: SubjectSectionProps) {
  if (!master) return null;

  return (
    <div className="border rounded-lg p-4 space-y-4 bg-white">
      <div>
        <label className="text-xs font-medium mb-1 block">Subject</label>
        <Input
          value={master.subject || ""}
          onChange={(e) => onChange({ ...master, subject: e.target.value })}
        />
      </div>
      <div>
        <label className="text-xs font-medium mb-1 block">
          Quotation Validity
        </label>
        <Input
          placeholder="e.g. 30 days from the date of quotation"
          value={master.quotationValidity || ""}
          onChange={(e) =>
            onChange({ ...master, quotationValidity: e.target.value })
          }
        />
      </div>
    </div>
  );
}

type DescriptionsSectionProps = {
  clientName: string;
  main: Page1Main;
  onChange: (m: Page1Main) => void;
};

function DescriptionsSection({
  clientName,
  main,
  onChange,
}: DescriptionsSectionProps) {
  const ensureDefaultDescription1 = React.useCallback(() => {
    if (!main.description1 || !main.description1.trim()) {
      return `Dear ${clientName || "[Client Name]"},\n`;
    }
    return main.description1;
  }, [clientName, main.description1]);

  React.useEffect(() => {
    if (!main.description1 || main.description1 === "Dear [Client Name],\n") {
      onChange({ ...main, description1: ensureDefaultDescription1() });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientName]);

  return (
    <div className="border rounded-lg p-4 space-y-4 bg-white">
      <div>
        <label className="text-xs font-medium mb-1 block">
          Description 1 (Greeting + Intro)
        </label>
        <Textarea
          rows={4}
          value={main.description1 || ""}
          onChange={(e) => onChange({ ...main, description1: e.target.value })}
        />
      </div>
      <div>
        <label className="text-xs font-medium mb-1 block">
          Description 2 (Additional Description)
        </label>
        <Textarea
          rows={4}
          value={main.description2 || ""}
          onChange={(e) => onChange({ ...main, description2: e.target.value })}
        />
      </div>
    </div>
  );
}

type PricingSectionProps = {
  items: Page1Item[];
  setItems: (items: Page1Item[]) => void;
  subtotal: number;
  igstPercent: number;
  igstAmount: number;
  totalAmount: number;
  totalAmountInWords: string;
};

function PricingSection({
  items,
  setItems,
  subtotal,
  igstPercent,
  igstAmount,
  totalAmount,
  totalAmountInWords,
}: PricingSectionProps) {
  const updateItem = (index: number, patch: Partial<Page1Item>) => {
    const clone = [...items];
    clone[index] = { ...clone[index], ...patch };
    setItems(clone);
  };

  const addRow = () => {
    setItems([
      ...items,
      { description: "", unit: "", quantity: 1, unitRate: 0, igstPercent: 18 },
    ]);
  };

  const removeRow = (index: number) => {
    const clone = items.filter((_, idx) => idx !== index);
    setItems(
      clone.length
        ? clone
        : [
            {
              description: "",
              unit: "",
              quantity: 1,
              unitRate: 0,
              igstPercent: 18,
            },
          ]
    );
  };

  return (
    <div className="border rounded-lg p-4 space-y-4 bg-white">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">Pricing</h3>
        {/* <Button size="sm" variant="outline" onClick={addRow}>
          Add Row
        </Button> */}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border rounded">
          <thead className="bg-yellow-100">
            <tr>
              <th className="p-2 border">Description</th>
              <th className="p-2 border">Unit</th>
              <th className="p-2 border">Qty</th>
              <th className="p-2 border">Unit Rate (Rs.)</th>
              <th className="p-2 border">IGST %</th>
              <th className="p-2 border">Line Total</th>
              {/* <th className="p-2 border text-right">Actions</th> */}
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => {
              const lineTotal = (it.quantity || 0) * (it.unitRate || 0);
              return (
                <tr key={i}>
                  <td className="p-2 border">
                    <Input
                      value={it.description || ""}
                      onChange={(e) =>
                        updateItem(i, { description: e.target.value })
                      }
                    />
                  </td>
                  <td className="p-2 border">
                    <Input
                      value={it.unit || ""}
                      onChange={(e) => updateItem(i, { unit: e.target.value })}
                    />
                  </td>
                  <td className="p-2 border">
                    <Input
                      type="number"
                      value={it.quantity}
                      onChange={(e) =>
                        updateItem(i, { quantity: Number(e.target.value) || 0 })
                      }
                    />
                  </td>
                  <td className="p-2 border">
                    <Input
                      type="number"
                      value={it.unitRate}
                      onChange={(e) =>
                        updateItem(i, { unitRate: Number(e.target.value) || 0 })
                      }
                    />
                  </td>
                  <td className="p-2 border">
                    <Input
                      type="number"
                      value={it.igstPercent}
                      onChange={(e) =>
                        updateItem(i, {
                          igstPercent: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="p-2 border text-right">
                    Rs. {lineTotal.toFixed(2)}
                  </td>
                  {/* <td className="p-2 border text-right">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeRow(i)}
                    >
                      ✕
                    </Button>
                  </td> */}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-end space-y-1 text-sm">
        <div>
          Subtotal: <strong>Rs. {subtotal.toFixed(2)}</strong>
        </div>
        <div>
          IGST ({igstPercent}%): <strong>Rs. {igstAmount.toFixed(2)}</strong>
        </div>
        <div>
          Total Amount: <strong>Rs. {totalAmount.toFixed(2)}</strong>
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          In words: {totalAmountInWords}
        </div>
      </div>
    </div>
  );
}

type TechnicalProps = {
  main: Page1Main;
  onChange: (m: Page1Main) => void;
};

function TechnicalPointersSection({ main, onChange }: TechnicalProps) {
  return (
    <div className="border rounded-lg p-4 space-y-4 bg-white">
      <h3 className="font-medium text-sm">Technical Pointers</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium mb-1 block">Weight (kg)</label>
          <Input
            type="number"
            value={main.aluformWeight ?? ""}
            onChange={(e) =>
              onChange({
                ...main,
                aluformWeight: e.target.value ? Number(e.target.value) : null,
              })
            }
          />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">
            Accessories Weight (kg)
          </label>
          <Input
            type="number"
            value={main.msAccessoriesWeight ?? ""}
            onChange={(e) =>
              onChange({
                ...main,
                msAccessoriesWeight: e.target.value
                  ? Number(e.target.value)
                  : null,
              })
            }
          />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">
            {main.siteEngineerSupervisionCount || "[number]"} Vaba site engineer
            supervision until{" "}
            {addOrdinalSuffix(main.siteEngineerSupervisionSlabs || 0) || "[]"}{" "}
            slab casting x per building
          </label>
          <div className="flex gap-4">
            <Input
              type="number"
              value={main.siteEngineerSupervisionCount ?? ""}
              onChange={(e) =>
                onChange({
                  ...main,
                  siteEngineerSupervisionCount: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
            <Input
              type="number"
              value={main.siteEngineerSupervisionSlabs ?? ""}
              onChange={(e) =>
                onChange({
                  ...main,
                  siteEngineerSupervisionSlabs: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">
            {main.designEngineerSupervisionHandoverCount || "[number]"} Vaba
            design engineer supervision until handover of the project
          </label>
          <Input
            type="number"
            value={main.designEngineerSupervisionHandoverCount ?? ""}
            onChange={(e) =>
              onChange({
                ...main,
                designEngineerSupervisionHandoverCount: e.target.value
                  ? Number(e.target.value)
                  : null,
              })
            }
          />
        </div>
      </div>
    </div>
  );
}
