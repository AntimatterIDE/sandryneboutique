"use client";

import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadStoreImage } from "@/lib/admin/upload-store-image";
import {
  findMarkdownImages,
  insertMarkdownImage,
  removeMarkdownImage,
  replaceMarkdownImage,
  type MarkdownImage,
} from "@/lib/journal-images";

interface StoryPhotosProps {
  content: string;
  onContentChange: (content: string) => void;
  /** Where the cursor is in the story, captured before the file picker opens. */
  getInsertionPoint: () => { start: number; end: number };
}

export function StoryPhotos({ content, onContentChange, getInsertionPoint }: StoryPhotosProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef(content);
  const captionRef = useRef("");
  const targetRef = useRef<"add" | MarkdownImage>("add");
  const insertionRef = useRef<{ start: number; end: number } | null>(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  contentRef.current = content;
  captionRef.current = caption;

  const images = findMarkdownImages(content);

  const openPicker = (target: "add" | MarkdownImage) => {
    targetRef.current = target;
    if (target === "add") {
      insertionRef.current = insertionRef.current ?? getInsertionPoint();
    } else {
      insertionRef.current = null;
    }
    fileInputRef.current?.click();
  };

  const handleFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    const target = targetRef.current;
    const insertion = insertionRef.current;
    const captionAtPick = captionRef.current;
    setUploading(true);
    try {
      const url = await uploadStoreImage(file);
      if (!url) return;

      const latest = contentRef.current;
      if (target === "add") {
        onContentChange(insertMarkdownImage(latest, captionAtPick, url, insertion));
        setCaption("");
        toast.success("Photo added to the story. Save the post to publish it.");
      } else {
        onContentChange(replaceMarkdownImage(latest, target, { url }));
        toast.success("Photo replaced. Save the post to publish it.");
      }
    } finally {
      insertionRef.current = null;
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <Label>Photos in this story</Label>
        <p className="text-xs text-muted-foreground mt-1">
          Upload your own photos. A new photo is inserted where your cursor is in the story.
          Save the post after you change pictures.
        </p>
      </div>

      {images.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {images.map((image) => (
            <li key={`${image.start}-${image.url}`} className="border border-foreground/10 p-3 space-y-3">
              <div className="relative aspect-3/2 bg-muted overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={image.alt || "Story photo"}
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
              <Input
                value={image.alt}
                onChange={(e) =>
                  onContentChange(replaceMarkdownImage(content, image, { alt: e.target.value }))
                }
                placeholder="Caption (optional)"
                aria-label="Photo caption"
                className="rounded-none"
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onMouseDown={(e) => {
                    e.preventDefault();
                  }}
                  onClick={() => openPicker(image)}
                  className="rounded-none text-[11px] tracking-[0.16em] uppercase gap-2"
                >
                  {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
                  Replace
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={uploading}
                  onClick={() => {
                    onContentChange(removeMarkdownImage(content, image));
                    toast.success("Photo removed. Save the post to publish it.");
                  }}
                  className="rounded-none text-[11px] tracking-[0.16em] uppercase gap-2 text-destructive"
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Caption for the next photo (optional)"
          aria-label="Caption for the next photo"
          className="rounded-none"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,.jpg,.jpeg,.png,.webp,.avif,.gif"
          className="hidden"
          onChange={(e) => handleFile(e.target.files)}
        />
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onMouseDown={(e) => {
            e.preventDefault();
            insertionRef.current = getInsertionPoint();
          }}
          onClick={() => openPicker("add")}
          className="rounded-none text-[11px] tracking-[0.16em] uppercase gap-2 shrink-0"
        >
          {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
          Upload photo
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        JPG, PNG, or WebP up to 10MB. Export iPhone HEIC photos as JPG or PNG first.
      </p>
    </div>
  );
}
