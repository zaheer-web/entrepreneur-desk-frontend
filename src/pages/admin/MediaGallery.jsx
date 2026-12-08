import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Copy,
  Trash2,
  Upload,
  Image as ImageIcon,
  X,
  Check,
  Images,
  FileImage,
  RefreshCw,
} from "lucide-react";

import {
  apiDelete,
  apiGet,
  apiPatch,
  errorMessage,
} from "@/libs/api";

import {
  Field,
  PageHeader,
  dangerBtn,
  ghostBtn,
  inputCls,
} from "@/components/admin/Field";

import { useMediaUpload } from "@/components/admin/MediaPicker";
import { useAdmin } from "@/components/admin/AdminLayout";
import { cn } from "@/libs/utils";

const kb = (n) =>
  n > 1024 * 1024
    ? `${(n / 1024 / 1024).toFixed(1)} MB`
    : `${Math.round(n / 1024)} KB`;

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString([], {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const blackBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50";

const whiteBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-black transition-all hover:border-black hover:bg-gray-50 disabled:opacity-50";

const whiteInput =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-black outline-none placeholder:text-gray-400 focus:border-black focus:ring-2 focus:ring-black/10 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500";

export default function MediaGallery() {
  const { me, isAdmin } = useAdmin();
  const qc = useQueryClient();

  const media = useQuery({
    queryKey: ["admin-media"],
    queryFn: () => apiGet("/admin/media"),
  });

  const upload = useMediaUpload();

  const fileRef = useRef(null);

  const [selected, setSelected] = useState(null);
  const [alt, setAlt] = useState("");
  const [dragging, setDragging] = useState(false);

  const images = media.data ?? [];

  const uploadFiles = async (files) => {
    const list = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );

    if (!list.length) {
      toast.error("Please select valid image files.");
      return;
    }

    const results = await Promise.allSettled(
      list.map((file) => upload.mutateAsync(file))
    );

    const successful = results.filter(
      (result) => result.status === "fulfilled"
    ).length;

    const failed = results.length - successful;

    if (successful) {
      toast.success(
        `${successful} image${successful > 1 ? "s" : ""} uploaded successfully.`
      );
    }

    if (failed) {
      toast.error(`${failed} image upload${failed > 1 ? "s" : ""} failed.`);
    }

    qc.invalidateQueries({ queryKey: ["admin-media"] });
    qc.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const saveAlt = useMutation({
    mutationFn: (m) => apiPatch(`/admin/media/${m.id}`, { alt }),

    onSuccess: (updatedMedia) => {
      qc.invalidateQueries({ queryKey: ["admin-media"] });
      setSelected(updatedMedia);
      setAlt(updatedMedia.alt || "");
      toast.success("Alt text saved successfully.");
    },

    onError: (error) =>
      toast.error(errorMessage(error, "Could not save alt text.")),
  });

  const del = useMutation({
    mutationFn: (m) => apiDelete(`/admin/media/${m.id}`),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-media"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });

      setSelected(null);
      setAlt("");

      toast.success("Image removed from gallery.");
    },

    onError: (error) =>
      toast.error(errorMessage(error, "Could not delete image.")),
  });

  const canEdit = (mediaItem) =>
    isAdmin || mediaItem.uploaded_by === me.user_id;

  const handleSelect = (item) => {
    setSelected(item);
    setAlt(item.alt || "");
  };

  const copyImageUrl = async () => {
    if (!selected) return;

    try {
      await navigator.clipboard.writeText(
        window.location.origin + selected.url
      );

      toast.success("Image link copied.");
    } catch {
      toast.error("Could not copy image link.");
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    void uploadFiles(event.dataTransfer.files);
  };

  return (
    <div
      className="min-h-screen space-y-7 bg-white text-black"
      data-testid="admin-media-page"
    >
      {/* PAGE HEADER */}
      <PageHeader
        eyebrow="Media library"
        title="Gallery"
        actions={
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              data-testid="media-file-input"
              onChange={(event) => {
                if (event.target.files) {
                  void uploadFiles(event.target.files);
                }

                event.target.value = "";
              }}
            />

            <button
              type="button"
              className={blackBtn}
              onClick={() => fileRef.current?.click()}
              disabled={upload.isPending}
              data-testid="media-upload-btn"
            >
              <Upload className="size-4" />

              {upload.isPending ? "Uploading..." : "Upload images"}
            </button>
          </>
        }
      />

      {/* GALLERY OVERVIEW */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5">
          <div className="grid size-12 place-items-center rounded-lg bg-gray-100">
            <Images className="size-6 text-black" />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total images</p>
            <h3 className="mt-1 text-2xl font-semibold text-black">
              {images.length}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5">
          <div className="grid size-12 place-items-center rounded-lg bg-gray-100">
            <FileImage className="size-6 text-black" />
          </div>

          <div>
            <p className="text-sm text-gray-500">Image formats</p>
            <h3 className="mt-1 text-2xl font-semibold text-black">
              JPG, PNG, WebP
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:col-span-2 lg:col-span-1">
          <div className="grid size-12 place-items-center rounded-lg bg-gray-100">
            <Upload className="size-6 text-black" />
          </div>

          <div>
            <p className="text-sm text-gray-500">Upload limit</p>
            <h3 className="mt-1 text-2xl font-semibold text-black">
              10 MB
            </h3>
          </div>
        </div>
      </div>

      {/* UPLOAD DROPZONE */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={handleDrop}
        className={cn(
          "rounded-xl border-2 border-dashed px-6 py-10 text-center transition-all",
          dragging
            ? "border-black bg-gray-100"
            : "border-gray-300 bg-gray-50 hover:border-gray-500"
        )}
        data-testid="media-dropzone"
      >
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-white shadow-sm">
          <Upload className="size-6 text-black" />
        </div>

        <h3 className="mt-4 text-lg font-semibold text-black">
          Drag and drop your images here
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Upload JPG, PNG, WebP, GIF, SVG or ICO files.
        </p>

        <p className="mt-1 text-xs text-gray-400">
          Maximum file size: 10 MB per image
        </p>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={upload.isPending}
          className={`${whiteBtn} mt-5`}
        >
          <Upload className="size-4" />
          Browse files
        </button>
      </div>

      {/* GALLERY SECTION */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* IMAGE GRID */}
        <section className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-black">
                All images
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage and organize your uploaded media.
              </p>
            </div>

            <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600">
              {images.length} Files
            </span>
          </div>

          {media.isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-square animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : media.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-8 text-center">
              <p className="font-medium text-red-700">
                Could not load gallery images.
              </p>

              <button
                type="button"
                onClick={() => media.refetch()}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-black underline"
              >
                <RefreshCw className="size-4" />
                Try again
              </button>
            </div>
          ) : images.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-16 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-white">
                <ImageIcon className="size-7 text-gray-400" />
              </div>

              <h3 className="mt-4 font-semibold text-black">
                No images uploaded yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Upload your first image to get started.
              </p>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={`${blackBtn} mt-5`}
              >
                <Upload className="size-4" />
                Upload image
              </button>
            </div>
          ) : (
            <div
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
              data-testid="media-grid"
            >
              {images.map((item) => {
                const isSelected = selected?.id === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={cn(
                      "group relative aspect-square overflow-hidden rounded-xl border-2 bg-gray-100 text-left transition-all",
                      isSelected
                        ? "border-black ring-2 ring-black/10"
                        : "border-transparent hover:border-gray-400"
                    )}
                    data-testid={`media-item-${item.id}`}
                    aria-label={`Select ${item.filename}`}
                  >
                    <img
                      src={item.url}
                      alt={item.alt || item.filename}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />

                    {isSelected && (
                      <div className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-black text-white shadow-md">
                        <Check className="size-4" />
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-8 transition-transform group-hover:translate-y-0">
                      <p className="truncate text-xs font-medium text-white">
                        {item.filename}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* IMAGE DETAILS PANEL */}
        <aside
          className="h-fit overflow-hidden rounded-xl border border-gray-200 bg-white xl:sticky xl:top-6"
          data-testid="media-details"
        >
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <div>
              <h3 className="font-semibold text-black">
                Image details
              </h3>

              <p className="mt-0.5 text-xs text-gray-500">
                Preview and manage selected image
              </p>
            </div>

            {selected && (
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setAlt("");
                }}
                className="grid size-8 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-black"
                aria-label="Close image details"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {!selected ? (
            <div className="px-5 py-12 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-gray-100">
                <ImageIcon className="size-7 text-gray-400" />
              </div>

              <h4 className="mt-4 font-medium text-black">
                No image selected
              </h4>

              <p className="mx-auto mt-2 max-w-[220px] text-sm leading-6 text-gray-500">
                Select an image from the gallery to view its details, edit alt
                text or copy its link.
              </p>
            </div>
          ) : (
            <div className="space-y-5 p-5">
              {/* PREVIEW */}
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                <img
                  src={selected.url}
                  alt={selected.alt || selected.filename}
                  className="max-h-[260px] w-full object-contain"
                />
              </div>

              {/* FILE INFORMATION */}
              <div className="space-y-3 rounded-lg bg-gray-50 p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    File name
                  </p>

                  <p
                    className="mt-1 break-all text-sm font-medium text-black"
                    data-testid="media-details-filename"
                  >
                    {selected.filename}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      File size
                    </p>

                    <p className="mt-1 text-sm font-medium text-black">
                      {kb(selected.size)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Format
                    </p>

                    <p className="mt-1 text-sm font-medium text-black">
                      {selected.content_type?.split("/")[1]?.toUpperCase() ||
                        "Image"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Uploaded by
                  </p>

                  <p className="mt-1 text-sm font-medium text-black">
                    {selected.uploaded_by_name || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Upload date
                  </p>

                  <p className="mt-1 text-sm font-medium text-black">
                    {formatDate(selected.created_at)}
                  </p>
                </div>
              </div>

              {/* ALT TEXT */}
              <Field
                label="Alt text"
                htmlFor="media-alt"
                help="Describe the image briefly. This helps screen readers and search engines understand your image."
              >
                <input
                  id="media-alt"
                  value={alt}
                  onChange={(event) => setAlt(event.target.value)}
                  disabled={!canEdit(selected)}
                  placeholder="Enter image description..."
                  className={cn(inputCls, whiteInput)}
                  data-testid="media-alt-input"
                />
              </Field>

              {!canEdit(selected) && (
                <p className="text-xs text-gray-500">
                  You can only edit images uploaded by you.
                </p>
              )}

              {/* ACTION BUTTONS */}
              <div className="grid grid-cols-2 gap-2">
                {canEdit(selected) && (
                  <button
                    type="button"
                    className={blackBtn}
                    onClick={() => saveAlt.mutate(selected)}
                    disabled={saveAlt.isPending}
                    data-testid="media-save-alt-btn"
                  >
                    <Check className="size-4" />

                    {saveAlt.isPending ? "Saving..." : "Save alt text"}
                  </button>
                )}

                <button
                  type="button"
                  className={whiteBtn}
                  onClick={copyImageUrl}
                  data-testid="media-copy-url-btn"
                >
                  <Copy className="size-4" />
                  Copy link
                </button>

                {canEdit(selected) && (
                  <button
                    type="button"
                    className={cn(
                      dangerBtn,
                      "col-span-2 justify-center"
                    )}
                    disabled={del.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Remove this image from the gallery? Pages already using it may show a placeholder."
                        )
                      ) {
                        del.mutate(selected);
                      }
                    }}
                    data-testid="media-delete-btn"
                  >
                    <Trash2 className="size-4" />
                    {del.isPending ? "Deleting..." : "Delete image"}
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}