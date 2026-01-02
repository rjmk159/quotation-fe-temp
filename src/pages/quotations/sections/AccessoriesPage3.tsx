import { useEffect, useState } from "react";
import { Plus, Minus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../../api/index";
import { useToast } from "../../../hooks/use-toast";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import AccessoriesSelect from "../../dashboard/accessories/components/AccessoriesSelect";
import { Input } from "../../../components/ui/input";
import { useParams } from "wouter";
import { useDispatch } from "react-redux";
import { setQuotationPage } from "../store/quotationSlice";

/* ------------------------------------------------------------------ */
/* TYPES */
/* ------------------------------------------------------------------ */

interface AccessoryOption {
  value: string;
  label: string;
  category?: string;
  image?: string;
}

interface IncludedAccessory {
  item: AccessoryOption | null;
  quantity: string;
}

interface ExcludedAccessory {
  item: AccessoryOption | null;
  description: string;
}

interface AccessoriesPageProps {
  quotationId: string;
}

/* ------------------------------------------------------------------ */
/* API FUNCTIONS */
/* ------------------------------------------------------------------ */

const getPage3 = async (quotationId: string) => {
  const { data } = await api.get(`/quotations/${quotationId}/page/3`);
  return data;
};

const savePage3 = async (
  quotationId: string,
  payload: {
    includedAccessories: IncludedAccessory[];
    excludedAccessories: ExcludedAccessory[];
  }
) => {
  const { data } = await api.patch(
    `/quotations/${quotationId}/page/3`,
    payload
  );
  return data;
};

/* ------------------------------------------------------------------ */
/* QUERY KEYS */
/* ------------------------------------------------------------------ */

const page3Key = (id?: string) => ["quotation", id ?? "new", "page3"];

/* ------------------------------------------------------------------ */
/* COMPONENT */
/* ------------------------------------------------------------------ */

export default function AccessoriesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const params = useParams<{ id: string }>();
  const quotationId = params?.id;
  const dispatch = useDispatch();

  /* ---------------- LOAD ---------------- */

  const { data, isLoading } = useQuery({
    queryKey: page3Key(quotationId),
    queryFn: () => getPage3(quotationId),
    enabled: !!quotationId,
  });

  /* ---------------- LOCAL STATE ---------------- */

  const [includedAccessories, setIncludedAccessories] = useState<
    IncludedAccessory[]
  >([]);

  const [excludedAccessories, setExcludedAccessories] = useState<
    ExcludedAccessory[]
  >([]);
  useEffect(() => {
    if (!Array.isArray(data?.accessories)) return;

    const included: IncludedAccessory[] = [];
    const excluded: ExcludedAccessory[] = [];

    data.accessories.forEach((acc: any) => {
      const option: AccessoryOption = {
        value: acc._id,
        label: acc.name,
        category: acc.category,
        image: acc.image,
      };

      if (acc.included) {
        included.push({
          item: option,
          quantity: acc.quantity?.toString() || "",
        });
      } else {
        excluded.push({
          item: option,
          description: acc.description || "",
        });
      }
    });

    setIncludedAccessories(included);
    setExcludedAccessories(excluded);
  }, [data]);

  /* ---------------- SAVE ---------------- */

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () =>
      savePage3(quotationId, {
        includedAccessories,
        excludedAccessories,
      }),
    onSuccess: () => {
      toast({
        title: "Accessories saved",
        description: "Accessories saved",
      });
      queryClient.invalidateQueries({
        queryKey: page3Key(quotationId),
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Save failed",
        variant: "destructive",
      });
      //
    },
  });

  /* ---------------- HANDLERS ---------------- */

  const addIncluded = () =>
    setIncludedAccessories([
      ...includedAccessories,
      { item: null, quantity: "" },
    ]);

  const addExcluded = () =>
    setExcludedAccessories([
      ...excludedAccessories,
      { item: null, description: "" },
    ]);

  const removeIncluded = (i: number) =>
    setIncludedAccessories(includedAccessories.filter((_, idx) => idx !== i));

  const removeExcluded = (i: number) =>
    setExcludedAccessories(excludedAccessories.filter((_, idx) => idx !== i));

  /* ---------------- RENDER ---------------- */

  useEffect(() => {
    console.log("Included Accessories:", includedAccessories);
    dispatch(
      setQuotationPage({
        page: "3",
        data: {
          includedAccessories,
          excludedAccessories,
        },
      })
    );
  }, [includedAccessories, excludedAccessories]);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Accessories Management</h2>

      <div className="grid grid-cols-2 gap-6">
        {/* INCLUDED */}
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between text-green-600 text-lg font-semibold">
              Included Accessories
              <Button size="sm" onClick={addIncluded}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {includedAccessories.map((acc, i) => (
              <div key={i} className="border p-3 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>Item #{i + 1}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => removeIncluded(i)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                </div>

                <Label>Item</Label>
                <AccessoriesSelect
                  value={acc.item}
                  onChange={(opt) => {
                    setIncludedAccessories((prev) =>
                      prev.map((acc, idx) =>
                        idx === i ? { ...acc, item: opt } : acc
                      )
                    );
                  }}
                />

                <Label>Quantity</Label>
                <Input
                  value={acc.quantity}
                  onChange={(e) => {
                    setIncludedAccessories((prev) =>
                      prev.map((acc, idx) =>
                        idx === i ? { ...acc, quantity: e.target.value } : acc
                      )
                    );
                  }}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* EXCLUDED */}
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between text-red-500 text-lg font-semibold">
              Excluded Accessories
              <Button size="sm" onClick={addExcluded}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {excludedAccessories.map((acc, i) => (
              <div key={i} className="border p-3 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>Item #{i + 1}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => removeExcluded(i)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                </div>

                <Label>Item</Label>
                <AccessoriesSelect
                  value={acc.item}
                  onChange={(opt) => {
                    setExcludedAccessories((prev) =>
                      prev.map((acc, idx) =>
                        idx === i ? { ...acc, item: opt } : acc
                      )
                    );
                  }}
                />

                <Label>Description</Label>
                <Input
                  value={acc.description}
                  onChange={(e) => {
                    setExcludedAccessories((prev) =>
                      prev.map((acc, idx) =>
                        idx === i ? { ...acc, description: e.target.value } : acc
                      )
                    );
                    }}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => mutateAsync()} disabled={isPending}>
          {isPending ? "Saving..." : "Save Page 3"}
        </Button>
      </div>
    </div>
  );
}

export { AccessoriesPage };
