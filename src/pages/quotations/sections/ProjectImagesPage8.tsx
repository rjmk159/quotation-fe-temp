import { useEffect, useState } from "react";
import { Plus, Minus, Image, Upload, Save, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import { Input } from "../../../components/ui/input";
import { useParams } from "wouter";
import api from "../../../api/index";
import { toast, useToast } from "../../../hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { useDispatch } from "react-redux";
import { setQuotationPage } from "../store/quotationSlice";

const CloudinaryPicker = ({
  onSelect,
  alreadySelected,
  maxSelectable,
}: {
  onSelect: (urls: string[]) => void;
  alreadySelected: string[];
  maxSelectable: number;
}) => {
  const { toast } = useToast();
  const [selected, setSelected] = useState<string[]>([]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["cloudinary-recent-images"],
    queryFn: async () => {
      const res = await api.get("/quotations/recent-images");
      return res.data;
    },
  });

  const images = (data?.images || []).filter(
    (img: any) => !alreadySelected.includes(img.url)
  );

  const toggleSelect = (url: string) => {
    if (selected.includes(url)) {
      setSelected((prev) => prev.filter((u) => u !== url));
      return;
    }

    if (selected.length >= maxSelectable) {
      toast({
        title: "Limit reached",
        description: `You can select only ${maxSelectable} more images.`,
        variant: "destructive",
      });
      return;
    }

    setSelected((prev) => [...prev, url]);
  };

  if (isLoading) {
    return <div className="py-10 flex justify-center">Loading images…</div>;
  }

  if (error) {
    return <p className="text-sm text-red-500">Failed to load images</p>;
  }

  return (
    <>
      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-7 gap-4 max-h-[420px] overflow-auto">
        {images.map((img: any) => {
          const isSelected = selected.includes(img.url);

          return (
            <div
              key={img.publicId}
              className={`relative cursor-pointer rounded overflow-hidden border aspect-square w-[100px] h-[100px] ${
                isSelected ? "border-primary" : "border-muted"
              }`}
              onClick={() => toggleSelect(img.url)}
            >
              <img
                src={img.url}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {isSelected && (
                <div className="absolute inset-0 bg-primary/40 flex items-center justify-center text-white text-2xl font-bold">
                  ✓
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-2 pt-4">
        <Button
          variant="outline"
          onClick={() => setSelected([])}
          disabled={!selected.length}
        >
          Clear
        </Button>
        <Button onClick={() => onSelect(selected)} disabled={!selected.length}>
          Add Selected ({selected.length})
        </Button>
      </div>
    </>
  );
};

/* -------------------------------- TYPES -------------------------------- */

type ProjectImage =
  | {
      type: "file";
      file: File;
      caption: string;
      preview: string;
    }
  | {
      type: "external";
      url: string;
      caption: string;
    };

/* ----------------------------- API CALLS -------------------------------- */

const fetchPage8 = async (id: string) => {
  const { data } = await api.get(`/quotations/${id}/page/8`);
  return data?.layout;
};

const savePage8 = async ({
  id,
  images,
}: {
  id: string;
  images: ProjectImage[];
}) => {
  const formData = new FormData();

  const metadata = images.map((img) => {
    if (img.type === "file") {
      formData.append("files", img.file);
      return { type: "file", caption: img.caption };
    }

    return {
      type: "external",
      url: img.url,
      caption: img.caption,
    };
  });

  formData.append("metadata", JSON.stringify(metadata));
  toast({ title: "Uploading Images may take a while...", variant: "default" });

  await api.patch(`/quotations/${id}/page/8`, formData);
};

/* ----------------------------- COMPONENT -------------------------------- */

export function ProjectImagesPage() {
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const dispatch = useDispatch();

  const { id: quotationId } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [pickerOpen, setPickerOpen] = useState(false);
  /* ------------------------------ QUERY -------------------------------- */

  const {
    data: layout,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["quotation-page-8", quotationId],
    queryFn: () => fetchPage8(quotationId!),
    enabled: !!quotationId,
  });

  /* --------------------------- HYDRATE STATE --------------------------- */

  useEffect(() => {
    if (!layout?.images) return;

    const hydrated: ProjectImage[] = layout.images.map((img: any) => ({
      type: "external",
      url: img.url,
      caption: img.caption || "",
    }));

    setImages(hydrated);
  }, [layout]);

  /* ---------------------------- MUTATION -------------------------------- */

  const { mutate: save, isPending: isSaving } = useMutation({
    mutationFn: savePage8,
    onSuccess: () => {
      toast({
        title: "Saved",
        description: "Project images updated successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: ["quotation-page-8", quotationId],
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save project images.",
        variant: "destructive",
      });
    },
  });

  /* --------------------------- IMAGE ACTIONS --------------------------- */

  const addExternalImage = () => {
    setImages((prev) => [...prev, { type: "external", url: "", caption: "" }]);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const updateImage = (
    index: number,
    field: "url" | "caption",
    value: string
  ) => {
    setImages((prev) => {
      const copy = [...prev];
      if (copy[index].type === "external") {
        (copy[index] as any)[field] = value;
      } else if (field === "caption") {
        copy[index].caption = value;
      }
      return copy;
    });
  };

  /* --------------------------- FILE HANDLERS --------------------------- */

  const handleFiles = (files: File[]) => {
    const mapped: ProjectImage[] = files
      .filter((f) => f.type.startsWith("image/"))
      .map((file) => ({
        type: "file",
        file,
        caption: file.name.replace(/\.[^/.]+$/, ""),
        preview: URL.createObjectURL(file),
      }));

    setImages((prev) => [...prev, ...mapped]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(Array.from(e.target.files || []));
  };

  /* ------------------------------ SAVE --------------------------------- */

  const handleSave = () => {
    save({ id: quotationId!, images });
  };

  useEffect(() => {
    console.log("Images updated:", images);
    dispatch(
      setQuotationPage({
        page: "8",
        data: { images },
      })
    );
  }, [images]);

  /* ------------------------------- UI ---------------------------------- */

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center text-destructive py-20">
        Failed to load project images.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Image className="h-5 w-5" />
              Project Images
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={addExternalImage}>
                <Plus className="h-4 w-4 mr-2" />
                Add URL
              </Button>
              <Button
                variant="outline"
                type="button"
                onClick={() => setPickerOpen(true)}
              >
                Select from Library
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Total Images: {images.length} / 12
        </CardContent>
      </Card>

      {/* Upload Area */}
      <Card
        className={`border-2 border-dashed ${
          dragActive ? "border-primary bg-primary/5" : "border-muted"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        <CardContent className="py-12 flex flex-col items-center">
          <Upload className="h-12 w-12 mb-4 text-muted-foreground" />
          <p className="font-medium">Drag & drop images here</p>
          <p className="text-sm text-muted-foreground mb-4">
            or browse from your device
          </p>
          <input
            type="file"
            multiple
            accept="image/*"
            hidden
            id="file-input"
            onChange={handleFileSelect}
          />
          <Button
            variant="outline"
            onClick={() => document.getElementById("file-input")?.click()}
          >
            Browse Files
          </Button>
        </CardContent>
      </Card>

      {/* Image Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {images.map((img, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  Image #{index + 1}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => removeImage(index)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video bg-muted rounded overflow-hidden flex items-center justify-center">
                  {img.type === "file" ? (
                    <img
                      src={img.preview}
                      className="w-full h-full object-cover"
                    />
                  ) : img.url ? (
                    <img src={img.url} className="w-full h-full object-cover" />
                  ) : (
                    <Image className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>

                {img.type === "external" && (
                  <div>
                    <Label>Image URL</Label>
                    <Input
                      value={img.url}
                      onChange={(e) =>
                        updateImage(index, "url", e.target.value)
                      }
                    />
                  </div>
                )}

                <div>
                  <Label>Caption</Label>
                  <Input
                    value={img.caption}
                    onChange={(e) =>
                      updateImage(index, "caption", e.target.value)
                    }
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {pickerOpen && (
        <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Select Image(s)</DialogTitle>
            </DialogHeader>

            <CloudinaryPicker
              alreadySelected={images
                .filter((i) => i.type === "external")
                .map((i) => i.url)}
              maxSelectable={12 - images.length}
              onSelect={(urls) => {
                setImages((prev) => [
                  ...prev,
                  ...urls.map(
                    (url): ProjectImage => ({
                      type: "external" as const,
                      url,
                      caption: "",
                    })
                  ),
                ]);
                setPickerOpen(false);
              }}
            />

            <DialogFooter>
              <Button variant="ghost" onClick={() => setPickerOpen(false)}>
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
