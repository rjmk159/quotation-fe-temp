"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, Minus, Save, Loader2, Layers } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import { Input } from "../../../components/ui/input";
import api from "../../../api/index";
import { useParams } from "wouter";
import { useToast } from "../../../hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import CategorySelect from "../../dashboard/categories/components/CategorySelect";
import { useDispatch } from "react-redux";
import { setQuotationPage } from "../store/quotationSlice";

/* ------------------------------------------------------------------ */
/* TYPES */
/* ------------------------------------------------------------------ */

interface Page9Image {
  imageUrl: string;
  caption: string;
  description: string;
}

interface Page9CategoryBlock {
  categoryId: string;
  categoryName: string;
  images: Page9Image[];
}

/* ------------------------------------------------------------------ */
/* API HELPERS */
/* ------------------------------------------------------------------ */

const fetchPage9 = async (id: string) => {
  const { data } = await api.get(`/quotations/${id}/page/9`);
  return data || {};
};

const savePage9 = async ({
  id,
  categories,
}: {
  id: string;
  categories: Page9CategoryBlock[];
}) => {
  await api.patch(`/quotations/${id}/page/9`, {
    categories: categories.map((c) => ({
      categoryId: c.categoryId,
      images: c.images.map((img) => ({
        imageUrl: img.imageUrl,
        caption: img.caption,
        description: img.description,
      })),
    })),
  });
};

/* ------------------------------------------------------------------ */
/* COMPONENT */
/* ------------------------------------------------------------------ */

export default function QuotationPage9PredefinedImages() {
  const { id: quotationId } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const [categories, setCategories] = useState<Page9CategoryBlock[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );

  /* ---------------- LOAD PAGE 9 ON LOAD ---------------- */

  const { data: page9Categories, isLoading } = useQuery({
    queryKey: ["quotation-page-9", quotationId],
    queryFn: () => fetchPage9(quotationId!),
    enabled: !!quotationId,
  });

  useEffect(() => {
    if (!page9Categories) return;

    setCategories([
      {
        categoryId: page9Categories.categoryId,
        categoryName: page9Categories.categoryName,
        images: page9Categories.images || [],
      },
    ]);
  }, [page9Categories]);

  useEffect(() => {
    console.log("Categories updated:", categories);
    dispatch(
      setQuotationPage({
        page: "9",
        data: { categories },
      })
    );
  }, [categories]);

  /* ---------------- FETCH CATEGORY ON SELECT ---------------- */

  const { data: category } = useQuery({
    queryKey: ["category-details", selectedCategoryId],
    queryFn: async () => {
      const res = await api.get(`/admin/categories/${selectedCategoryId}`);
      return res.data.category ?? res.data;
    },
    enabled: !!selectedCategoryId,
  });

  /* ---------------- MAP CATEGORY → IMAGES ---------------- */

  useEffect(() => {
    if (!category) return;

    const images: Page9Image[] = (category.images || [])
      .map((img: any) => ({
        imageUrl: img,
        caption: category.name,
        description: category.description || "",
      }))
      .filter((i: any) => i.imageUrl);

    if (!images.length) return;
    setCategories((prev) => [
      ...prev,
      {
        categoryId: category._id,
        categoryName: category.name,
        images,
      },
    ]);
  }, [category]);

  /* ---------------- SAVE ---------------- */

  const { mutate: save, isPending } = useMutation({
    mutationFn: savePage9,
    onSuccess: () => {
      toast({
        title: "Saved",
        description: "Page 9 saved successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: ["quotation-page-9", quotationId],
      });
    },
    onError: () =>
      toast({
        title: "Error",
        description: "Failed to save Page 9",
        variant: "destructive",
      }),
  });

  const handleSave = () => {
    save({ id: quotationId!, categories });
  };
  /* ---------------- IMAGE ACTIONS ---------------- */

  const removeImage = (catIndex: number, imgIndex: number) => {
    setCategories((prev) => {
      const copy = [...prev];
      copy[catIndex].images.splice(imgIndex, 1);
      return copy;
    });
  };

  const updateImage = (
    catIndex: number,
    imgIndex: number,
    field: "caption" | "description",
    value: string
  ) => {
    setCategories((prev) => {
      const copy = [...prev];
      copy[catIndex].images[imgIndex] = {
        ...copy[catIndex].images[imgIndex],
        [field]: value,
      };
      return copy;
    });
  };

  useEffect(() => {}, [categories]);

  /* ---------------- UI ---------------- */
  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              Predefined Category Images
            </div>

            <Button onClick={handleSave} disabled={isPending}>
              {isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save
            </Button>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <Label>Select Category</Label>
          <CategorySelect
            value={{
              value: page9Categories?.category?._id,
              name: page9Categories?.category?.name,
              ...page9Categories?.category,
            }}
            onChange={(opt: any) => setSelectedCategoryId(opt?.value || null)}
          />
        </CardContent>
      </Card>

      {/* CATEGORY BLOCKS */}
      {categories.map((cat, catIndex) => (
        <div key={cat.categoryId} className="space-y-4">
          <h3 className="text-lg font-semibold">{cat.categoryName}</h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {cat.images.map((img, imgIndex) => (
              <Card key={img.imageUrl}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    Image #{imgIndex + 1}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeImage(catIndex, imgIndex)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="aspect-video bg-muted rounded overflow-hidden">
                    <img
                      src={img.imageUrl}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <Label>Caption</Label>
                    <Input
                      value={img.caption}
                      onChange={(e) =>
                        updateImage(
                          catIndex,
                          imgIndex,
                          "caption",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Input
                      value={img.description}
                      onChange={(e) =>
                        updateImage(
                          catIndex,
                          imgIndex,
                          "description",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}

      {/* EMPTY STATE */}
      {!categories.length && (
        <div className="text-center py-20 border rounded-lg bg-gray-50">
          <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-40" />
          <p className="text-xl font-semibold mb-2">No predefined images</p>
          <p className="text-sm text-muted-foreground">
            Select a category to load its predefined images.
          </p>
        </div>
      )}
    </div>
  );
}
