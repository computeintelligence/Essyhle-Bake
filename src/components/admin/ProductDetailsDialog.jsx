import { useState } from "react";
import { backend } from "@/api/backend";
import { Image } from "@/components/ui/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ProductDetailsDialog({
  product,
  open,
  onOpenChange,
  onSaved,
}) {
  const [image, setImage] = useState(product.image || "");
  const [description, setDescription] = useState(product.description || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await backend.integrations.Core.UploadPublicFile({ file });
      setImage(file_url);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const patch = {
        image: image.trim(),
        description: description.trim(),
      };
      await backend.entities.Product.update(product.id, patch);
      onSaved(patch);
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-[22px] border-sand bg-cream sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="font-display text-[20px] leading-tight text-chocolate">
            {product.flavor ? `${product.flavor} · ` : ""}
            {product.name} {product.variant}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          <div className="overflow-hidden rounded-[16px] border border-sand bg-[#FBF5EA]">
            {image ? (
              <Image src={image} alt={product.name} className="h-32 w-full object-cover" />
            ) : (
              <p className="py-10 text-center text-[11px] uppercase tracking-[0.14em] text-chocolate/35">
                No photo yet
              </p>
            )}
          </div>

          <div>
            <label className="eb-label">Photo URL</label>
            <input
              value={image}
              onChange={(event) => setImage(event.target.value)}
              className="eb-field"
              placeholder="https://…"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-center rounded-full border border-sand py-2 text-[10.5px] uppercase tracking-[0.12em] text-chocolate/60 transition hover:border-gold">
            {uploading ? "Uploading…" : "Upload photo"}
            <input
              type="file"
              accept="image/*"
              onChange={upload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <div>
            <label className="eb-label">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className="eb-field resize-none"
              placeholder="Buttery, crumbly and baked fresh the morning of collection."
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex-1 rounded-full bg-terracotta px-5 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-cream disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-full border border-sand px-4 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-chocolate/55"
            >
              Cancel
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}