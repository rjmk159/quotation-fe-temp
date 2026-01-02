"use client";

import { Textarea } from "../../../components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { Plus, Minus, Clock, Truck, Shield, HardHat } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import api from "../../../api/index";
import { useParams } from "wouter";
import { useToast } from "../../../hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import BankSelect from "../../dashboard/bank/components/BankSelect";
import { useDispatch } from "react-redux";
import { setQuotationPage } from "../store/quotationSlice";

/* ------------------------------------------------------------------ */
/* TYPES */
/* ------------------------------------------------------------------ */

interface Timeline {
  shellPlanDays?: number;
  dispatchStartDays?: number;
  orderCompletionDays?: number;
}

interface TextItem {
  text: string;
}

interface BankItem {
  bankId: string;
  name: string;
}

const page7Key = (id?: string) => ["quotation", id, "page7"];
const normalizeTextList = (list: any[]): TextItem[] =>
  Array.isArray(list) ? list.map((i) => ({ text: i.text })) : [];

export default function Page7TermsTimeline() {
  const params = useParams<{ id: string }>();
  const quotationId = params?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const initializedRef = useRef(false);

  const [timeline, setTimeline] = useState<Timeline>({});
  const [transport, setTransport] = useState<any[]>([]);
  const [guarantee, setGuarantee] = useState<any[]>([]);
  const [supervision, setSupervision] = useState<any[]>([]);
  const [banks, setBanks] = useState<any[]>([]);

  // Auto-save defaults once after 2 seconds

  /* ---------------- LOAD ---------------- */

  const { data, isLoading } = useQuery({
    queryKey: page7Key(quotationId),
    queryFn: async () => {
      const res = await api.get(`/quotations/${quotationId}/page/7`);
      return res.data;
    },
    enabled: !!quotationId,
  });

  // -------------------------------------------
  // UPDATE HELPERS
  // -------------------------------------------
  const updateText = (
    list: TextItem[],
    setter: React.Dispatch<React.SetStateAction<TextItem[]>>,
    index: number,
    value: string
  ) => {
    const copy = [...list];
    copy[index] = { text: value };
    setter(copy);
  };

  const addLine = (setter: React.Dispatch<React.SetStateAction<TextItem[]>>) =>
    setter((prev) => [...prev, { text: "" }]);

  const removeLine = (
    setter: React.Dispatch<React.SetStateAction<TextItem[]>>,
    index: number
  ) => setter((prev) => prev.filter((_, i) => i !== index));

  const removeBank = (bankId: string) =>
    setBanks((prev) => prev.filter((b) => b.bankId !== bankId));

  // -------------------------------------------
  // DEFAULTS (pre-filled sentences)
  // -------------------------------------------
  const defaultTransport = [
    "Pallet to be dispatched sequence wise & flat wise",
    "Pallet size will be 1800 mm x 2400 mm",
    "Pallets will be dispatched in trailers or trucks according to the situation of the site",
    "Unloading in buyer’s scope with the help of tower crane or hydra",
    "Transport & insurance cost in seller’s scope",
  ];

  const defaultGuarantee = [
    "Pallet to be dispatched sequence wise & flat wise",
  ];

  const defaultSupervision = [
    "Lodging & boarding in buyer’s scope for 8-12 weeks or agreed upon number of slab castings.",
    "Slab casting will be done only after the approval of VABA slab casting checklist done in the guidance of the VABA site supervisor.",
    "PLEASE NOTE: ANY MOVEMENT ONSITE REGARDING SLAB CASTING WITHOUT THE PRESENCE OF A VABA SITE SUPERVISOR WILL NOT HOLD ANY RESPONSIBILITY ON OUR END.",
    "All bills and challans and pallet opening to be strictly done in the presence of a VABA site supervisor.",
    "PLEASE NOTE: Once the documents are signed by the storekeeper of the buyer’s side any misplacements of material onsite will be accounted as theft and will be billable again, against dispatch.",
  ];

  /* ---------------- SAVE ---------------- */

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async () =>
      api.patch(`/quotations/${quotationId}/page/7`, {
        timeline,
        transport,
        guarantee,
        supervision,
        banks,
      }),
    onSuccess: () => {
      toast({
        title: "Saved",
        description: "Page 7 saved successfully",
      });
      queryClient.invalidateQueries({
        queryKey: page7Key(quotationId),
      });
    },
    onError: (err: any) =>
      toast({
        title: "Error",
        description: err.response?.data?.message || "Save failed",
        variant: "destructive",
      }),
  });

  /* ---------------- AUTO-SAVE DEFAULTS (ONCE) ---------------- */

  /* ---------------- APPLY DATA + DEFAULTS (ONCE ONLY) ---------------- */

  useEffect(() => {
    if (!data || initializedRef.current) return;

    setTimeline(data.timeline ?? {});

    setTransport(
      data.transport?.length
        ? normalizeTextList(data.transport)
        : defaultTransport.map((t) => ({ text: t }))
    );

    setGuarantee(
      data.guarantee?.length
        ? normalizeTextList(data.guarantee)
        : defaultGuarantee.map((t) => ({ text: t }))
    );

    setSupervision(
      data.supervision?.length
        ? normalizeTextList(data.supervision)
        : defaultSupervision.map((t) => ({ text: t }))
    );

    setBanks(
      (data.banks || []).map((b: any) => ({
        bankId: b.bankId,
        name: b.name,
        branch: b.branch,
        accountNumber: b.accountNumber,
      }))
    );

    initializedRef.current = true;
  }, [data]);

  useEffect(() => {
    if (!quotationId) return;
    dispatch(
      setQuotationPage({
        page: "7",
        data: { timeline, transport, guarantee, supervision, banks },
      })
    );
  }, [timeline, transport, guarantee, supervision, banks, quotationId]);

  /* ---------------- AUTO-SAVE DEFAULTS (ONCE) ---------------- */

  if (!quotationId) return <div>Invalid quotation</div>;
  if (isLoading) return <div>Loading...</div>;
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Terms & Timeline – Detailed</h2>

      {/* ------------------------------------------- */}
      {/* PROJECT TIMELINE */}
      {/* ------------------------------------------- */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" /> Project Timeline
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div>
            <label className="font-medium">Shell Plan Submission Days</label>
            <Input
              type="number"
              placeholder="Shell Plan Days"
              value={timeline.shellPlanDays ?? ""}
              onChange={(e) =>
                setTimeline({
                  ...timeline,
                  shellPlanDays: Number(e.target.value) || undefined,
                })
              }
            />
            <p className="text-sm text-muted-foreground mt-1">
              VABA will submit the shell plan in{" "}
              <b>{timeline?.shellPlanDays ?? 3} days</b>.
            </p>
          </div>

          <div>
            <label className="font-medium">Dispatch Start Days</label>
            <Input
              type="number"
              placeholder="Dispatch Start Days"
              value={timeline.dispatchStartDays ?? ""}
              onChange={(e) =>
                setTimeline({
                  ...timeline,
                  dispatchStartDays: Number(e.target.value) || undefined,
                })
              }
            />
            <p className="text-sm text-muted-foreground mt-1">
              Dispatches will start{" "}
              <b>{timeline?.dispatchStartDays ?? 20} days</b> after shell plan
              confirmation.
            </p>
          </div>

          <div>
            <label className="font-medium">Order Completion Days</label>
            <Input
              type="number"
              placeholder="Order Completion Days"
              value={timeline.orderCompletionDays ?? ""}
              onChange={(e) =>
                setTimeline({
                  ...timeline,
                  orderCompletionDays: Number(e.target.value) || undefined,
                })
              }
            />
            <p className="text-sm text-muted-foreground mt-1">
              VABA will complete the order within{" "}
              <b>{timeline?.orderCompletionDays || "[number]"} days</b>.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ---------------- TEXT SECTIONS ---------------- */}
      {[
        ["Transport Details", transport, setTransport, Truck],
        ["Guarantee & Warranty", guarantee, setGuarantee, Shield],
        ["Site Supervision", supervision, setSupervision, HardHat],
      ].map(([title, list, setter, Icon]: any, idx) => (
        <Card key={idx}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon className="h-5 w-5" /> {title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {list.map((item: TextItem, i: number) => (
              <div key={i} className="flex gap-2">
                <Textarea
                  value={item.text}
                  onChange={(e) => updateText(list, setter, i, e.target.value)}
                />
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => removeLine(setter, i)}
                >
                  <Minus />
                </Button>
              </div>
            ))}
            <Button onClick={() => addLine(setter)}>
              <Plus className="mr-2 h-4 w-4" /> Add Line
            </Button>
          </CardContent>
        </Card>
      ))}

      {/* ---------------- BANK DETAILS ---------------- */}
      <Card>
        <CardHeader>
          <CardTitle>Bank Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <BankSelect
            value={[]}
            onChange={(list) => setBanks(list.map((b) => ({ ...b })))}
          />

          <div className="flex flex-wrap gap-2">
            {banks.map((b) => (
              <div
                key={b.bankId}
                className="flex items-center gap-2 px-3 py-1 border rounded-md text-sm bg-slate-100"
              >
                <span>
                  {b.name}, {b.branch}, {b.accountNumber} {b.ifsc},{" "}
                  {b.accountHolderName}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => removeBank(b.bankId)}
                >
                  <Minus size={12} />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => mutateAsync()} disabled={isPending}>
          {isPending ? "Saving..." : "Save Page 7"}
        </Button>
      </div>
    </div>
  );
}
