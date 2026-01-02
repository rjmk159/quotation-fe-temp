"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { Input } from "../../../components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../../components/ui/card";
import { Textarea } from '../../../components/ui/textarea'
import { Plus, Minus, Image, Search } from "lucide-react";
import { Button } from "../../../components/ui/button";

interface MediaItem {
  _id: string;
  url: string;
  title: string;
}

interface Props {
  data: any;
  updateData: (updates: any) => void;
}

export default function Page10CustomImages({ data, updateData }: Props) {
  const custom = data.customImages || { items: [] };

  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);

  // -----------------------------------
  // FETCH MEDIA (WITH SEARCH)
  // -----------------------------------
  useEffect(() => {
    const fetchMedia = async () => {
      try {
        const res = await axios.get(`/api/admin/media?search=${mediaSearch}&limit=50`);
        setMediaList(res.data.items || []);
      } catch (e) {
        console.error("Error fetching media:", e);}
    };

    fetchMedia();
  }, [mediaSearch]);

  // -----------------------------------
  // UPDATE HELPERS
  // -----------------------------------
  const updateItems = (items: any[]) => {
    updateData({
      customImages: { items },
    });
  };

  const updateItemField = (index: number, key: string, value: any) => {
    const updated = [...custom.items];
    updated[index][key] = value;
    updateItems(updated);
  };

  const addItem = () => {
    updateItems([
      ...custom.items,
      { categoryLabel: "", imageId: "", caption: "", order: custom.items.length + 1 },
    ]);
  };

  const removeItem = (index: number) => {
    const updated = custom.items.filter((_: any, i: number) => i !== index);
    updateItems(updated);
  };

  // -----------------------------------
  // UI
  // -----------------------------------
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Custom Images</h2>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Image className="h-5 w-5" /> Add Custom Image Blocks
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">

          {/* ADD BUTTON */}
          <Button onClick={addItem} className="flex items-center gap-2">
            <Plus size={16} /> Add Custom Image
          </Button>

          {/* LIST OF ITEMS */}
          {custom.items.map((item: any, index: number) => (
            <Card key={index} className="p-4 border">
              <div className="flex justify-between items-center mb-4">
                <div className="font-semibold">Image #{index + 1}</div>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => removeItem(index)}
                  className="flex items-center gap-1"
                >
                  <Minus size={14} /> Remove
                </Button>
              </div>

              <div className="grid gap-4">

                {/* CATEGORY LABEL */}
                <div>
                  <label className="font-medium">Category Label</label>
                  <Input
                    placeholder="Enter label (e.g. 'Exterior Panels')"
                    value={item.categoryLabel}
                    onChange={(e) =>
                      updateItemField(index, "categoryLabel", e.target.value)
                    }
                  />
                </div>

                {/* ORDER */}
                <div>
                  <label className="font-medium">Display Order</label>
                  <Input
                    type="number"
                    value={item.order}
                    onChange={(e) =>
                      updateItemField(index, "order", Number(e.target.value))
                    }
                  />
                </div>

                {/* IMAGE PICKER */}
                <div className="space-y-2">
                  <label className="font-medium">Select Image</label>

                  <Input
                    placeholder="Search images..."
                    value={mediaSearch}
                    onChange={(e) => setMediaSearch(e.target.value)}
                    className="mb-3"
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {mediaList.map((m) => {
                      const selected = item.imageId === m._id;
                      return (
                        <div
                          key={m._id}
                          className={`relative border rounded-lg p-2 cursor-pointer ${
                            selected ? "ring-2 ring-primary" : ""
                          }`}
                          onClick={() => updateItemField(index, "imageId", m._id)}
                        >
                          <img
                            src={m.url}
                            alt={m.title}
                            className="w-full h-28 object-cover rounded"
                          />

                          <div className="text-xs mt-1 truncate">{m.title}</div>

                          {selected && (
                            <div className="absolute top-1 right-1 bg-primary text-white text-xs px-1 rounded">
                              Selected
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {mediaList.length === 0 && (
                      <p className="text-sm text-muted-foreground col-span-full">
                        No media found.
                      </p>
                    )}
                  </div>
                </div>

                {/* CAPTION */}
                <div>
                  <label className="font-medium">Caption</label>
                  <Textarea
                    rows={3}
                    placeholder="Caption or notes for this image..."
                    value={item.caption}
                    onChange={(e) =>
                      updateItemField(index, "caption", e.target.value)
                    }
                  />
                </div>

              </div>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
