import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Save,
  Globe,
  Image as ImageIcon,
  Search,
  Share2,
  Settings,
  ExternalLink,
  Loader2,
} from "lucide-react";

import { apiGet, apiPut, errorMessage } from "@/libs/api";
import { Field } from "@/components/admin/Field";
import { ImageInput } from "@/components/admin/MediaPicker";
import { AdminOnly } from "@/components/admin/AdminLayout";

const DEFAULT_SETTINGS = {
  site_title: "",
  tagline: "",
  site_description: "",
  organization_name: "",
  footer_text: "",
  logo_url: "",
  favicon_url: "",
  default_og_image: "",
  site_url: "",
  meta_keywords: "",
  google_site_verification: "",
  bing_site_verification: "",
  google_analytics_id: "",
  robots_extra: "",
  twitter_handle: "",
  linkedin_url: "",
  instagram_url: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200";

const textareaClass =
  "w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200";

const cardClass =
  "rounded-2xl border border-gray-200 bg-white shadow-sm";

function normalizeSettings(data = {}) {
  const normalized = { ...DEFAULT_SETTINGS, ...(data || {}) };

  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (typeof normalized[key] !== "string") {
      normalized[key] =
        normalized[key] == null ? "" : String(normalized[key]);
    }
  }

  return normalized;
}

function SectionCard({ icon: Icon, title, description, children }) {
  return (
    <section className={cardClass}>
      <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-800">
          <Icon className="size-5" />
        </div>

        <div>
          <h2 className="text-base font-bold text-gray-950">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-gray-500">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}

function SettingsInner() {
  const qc = useQueryClient();

  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: () => apiGet("/settings"),
  });

  const [form, setForm] = useState(null);

  useEffect(() => {
    if (settings.data && !form) {
      setForm(normalizeSettings(settings.data));
    }
  }, [settings.data, form]);

  const save = useMutation({
    mutationFn: (body) => apiPut("/admin/settings", body),

    onSuccess: (response) => {
      const normalized = normalizeSettings(response);

      qc.setQueryData(["settings"], normalized);
      setForm(normalized);

      toast.success("Settings saved — live on the website now.");
    },

    onError: (error) => {
      toast.error(errorMessage(error, "Could not save settings"));
    },
  });

  const set = (key, value) => {
    setForm((current) =>
      current ? { ...current, [key]: value } : current
    );
  };

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";

  if (settings.isError) {
    return (
      <div
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
        data-testid="admin-settings-page"
      >
        <h2 className="font-semibold text-red-800">
          Could not load settings
        </h2>
        <p className="mt-1 text-sm text-red-600">
          Please refresh the page and try again.
        </p>

        <button
          type="button"
          onClick={() => settings.refetch()}
          className="mt-4 rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800"
        >
          Try again
        </button>
      </div>
    );
  }

  if (settings.isLoading || !form) {
    return (
      <div className="flex min-h-60 items-center justify-center gap-3 text-sm text-gray-500">
        <Loader2 className="size-5 animate-spin text-black" />
        Loading website settings...
      </div>
    );
  }

  const txt = (key, label, help, placeholder = "", counter) => {
    const value = form[key] || "";

    return (
      <Field
        label={label}
        htmlFor={`set-${key}`}
        help={help}
        counter={
          counter
            ? { value: value.length, ideal: counter }
            : undefined
        }
      >
        <input
          id={`set-${key}`}
          value={value}
          onChange={(e) => set(key, e.target.value)}
          placeholder={placeholder}
          className={inputClass}
          data-testid={`settings-${key.replace(/_/g, "-")}-input`}
        />
      </Field>
    );
  };

  const siteDescription = form.site_description || "";
  const footerText = form.footer_text || "";
  const robotsExtra = form.robots_extra || "";
  const siteUrl = form.site_url || "";

  const publicUrl = (siteUrl || origin).replace(/\/$/, "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(normalizeSettings(form));
      }}
      data-testid="admin-settings-page"
      className="space-y-7"
    >
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-500">
            Website Configuration
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            Settings & SEO
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your website identity, branding, search visibility and social profiles.
          </p>
        </div>

        <button
          type="submit"
          disabled={save.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          data-testid="settings-save-btn"
        >
          {save.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}

          {save.isPending ? "Saving..." : "Save settings"}
        </button>
      </div>

      {/* Settings Grid */}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        {/* Identity */}
        <SectionCard
          icon={Globe}
          title="Website Identity"
          description="Control how your website introduces and describes itself."
        >
          {txt(
            "site_title",
            "Website title",
            "The name of your website. Appears in browser tabs after individual page titles.",
            "Entrepreneur Desk",
            [5, 40]
          )}

          {txt(
            "tagline",
            "Website tagline",
            "A short phrase describing your publication. Used in homepage title and branding.",
            "Stories of the world's boldest founders"
          )}

          <Field
            label="Homepage meta description"
            htmlFor="set-desc"
            help="The description Google may show for your homepage. Ideally keep it between 120 and 160 characters."
            counter={{ value: siteDescription.length, ideal: [120, 160] }}
          >
            <textarea
              id="set-desc"
              rows={4}
              value={siteDescription}
              onChange={(e) => set("site_description", e.target.value)}
              placeholder="Write a short description of your website..."
              className={textareaClass}
              data-testid="settings-site-description-input"
            />
          </Field>

          {txt(
            "organization_name",
            "Organisation name",
            "The publisher's legal or brand name. Used in Google's structured data as the publisher of articles.",
            "Entrepreneur Desk"
          )}

          <Field
            label="Footer text"
            htmlFor="set-footer"
            help="A short line displayed under the logo in your website footer. Leave empty to use the default."
          >
            <textarea
              id="set-footer"
              rows={3}
              value={footerText}
              onChange={(e) => set("footer_text", e.target.value)}
              placeholder="Enter footer description..."
              className={textareaClass}
              data-testid="settings-footer-text-input"
            />
          </Field>
        </SectionCard>

        {/* Brand Assets */}
        <SectionCard
          icon={ImageIcon}
          title="Brand Assets"
          description="Upload and manage your website logo, favicon and social sharing image."
        >
          <Field
            label="Website logo"
            help="Replaces the text logo in the header and footer. Use a transparent PNG or SVG. Recommended size: 400 × 80 px. A light-coloured logo works best with a dark header."
          >
            <ImageInput
              value={form.logo_url || ""}
              onChange={(value) => set("logo_url", value)}
              testId="settings-logo"
            />
          </Field>

          <div className="border-t border-gray-100" />

          <Field
            label="Favicon"
            help="The small icon displayed in the browser tab. Upload a square PNG or ICO, preferably at least 48 × 48 px."
          >
            <ImageInput
              value={form.favicon_url || ""}
              onChange={(value) => set("favicon_url", value)}
              testId="settings-favicon"
            />
          </Field>

          <div className="border-t border-gray-100" />

          <Field
            label="Default social share image"
            help="Used when a page does not have its own social sharing image. Recommended size: 1200 × 630 px."
          >
            <ImageInput
              value={form.default_og_image || ""}
              onChange={(value) => set("default_og_image", value)}
              testId="settings-og-image"
            />
          </Field>
        </SectionCard>

        {/* Search Engines */}
        <SectionCard
          icon={Search}
          title="Search Engines & SEO"
          description="Configure search engine verification, indexing and website analytics."
        >
          {txt(
            "site_url",
            "Public website URL",
            `Your live domain with https and no trailing slash. Used for canonical links, sitemap and indexing. Leave empty to use the current address (${origin}).`,
            "https://entrepreneurdesk.co"
          )}

          {txt(
            "meta_keywords",
            "Website keywords",
            "Add comma-separated topics your website covers. Example: entrepreneurs, startups, founder interviews.",
            "entrepreneurs, startups, business"
          )}

          {txt(
            "google_site_verification",
            "Google Search Console verification code",
            'Choose HTML tag verification in Search Console and paste only the content value, not the complete meta tag.',
            "Enter Google verification code"
          )}

          {txt(
            "bing_site_verification",
            "Bing Webmaster verification code",
            "Get the meta tag verification value from Bing Webmaster Tools and paste only its content value.",
            "Enter Bing verification code"
          )}

          {txt(
            "google_analytics_id",
            "Google Analytics measurement ID",
            "Your GA4 measurement ID starting with G-. Leave empty to disable analytics.",
            "G-XXXXXXXXXX"
          )}

          <Field
            label="Extra robots.txt rules"
            htmlFor="set-robots"
            help="Advanced setting. Add extra robots.txt directives, for example Disallow: /private. The admin area is already blocked and the sitemap is linked automatically."
          >
            <textarea
              id="set-robots"
              rows={4}
              value={robotsExtra}
              onChange={(e) => set("robots_extra", e.target.value)}
              placeholder={"Disallow: /private\nAllow: /"}
              className={`${textareaClass} font-mono`}
              data-testid="settings-robots-extra-input"
            />
          </Field>

          {/* SEO Links */}
          <div
            className="rounded-xl border border-gray-200 bg-gray-50 p-4"
            data-testid="settings-seo-links"
          >
            <div className="flex items-center gap-2">
              <Globe className="size-4 text-gray-700" />
              <h3 className="text-sm font-bold text-gray-900">
                SEO Resources
              </h3>
            </div>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              Submit the following sitemap in Google Search Console and Bing Webmaster Tools.
            </p>

            <a
              href="/api/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="mt-2 flex items-center gap-2 break-all text-sm font-semibold text-black underline decoration-gray-400 underline-offset-4 hover:decoration-black"
            >
              {publicUrl}/api/sitemap.xml
              <ExternalLink className="size-3.5 shrink-0" />
            </a>

            <div className="mt-4 border-t border-gray-200 pt-3">
              <p className="text-xs font-semibold text-gray-500">
                ROBOTS.TXT
              </p>

              <a
                href="/api/robots.txt"
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-black underline decoration-gray-400 underline-offset-4 hover:decoration-black"
              >
                /api/robots.txt
                <ExternalLink className="size-3.5" />
              </a>
            </div>

            <p className="mt-4 text-xs leading-5 text-gray-500">
              Every publish or update automatically pings IndexNow (Bing, Yandex, Seznam, Naver) and, once a Google service-account key is added, the Google Indexing API.
            </p>
          </div>
        </SectionCard>

        {/* Social Profiles */}
        <SectionCard
          icon={Share2}
          title="Social Profiles"
          description="Add your official social media profiles for footer links and structured data."
        >
          {txt(
            "twitter_handle",
            "X (Twitter) handle",
            "Enter your X/Twitter handle with @. Used for Twitter/X share cards.",
            "@entrepreneurdesk"
          )}

          {txt(
            "linkedin_url",
            "LinkedIn page URL",
            "Full URL of your official LinkedIn company page.",
            "https://linkedin.com/company/your-page"
          )}

          {txt(
            "instagram_url",
            "Instagram profile URL",
            "Full URL of your official Instagram profile.",
            "https://instagram.com/your-profile"
          )}

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-2 text-gray-800">
              <Settings className="size-4" />
              <p className="text-sm font-semibold">
                Social profile information
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Make sure these URLs point to your official company profiles. Updated information will be used wherever social profile links are displayed on your website.
            </p>
          </div>
        </SectionCard>
      </div>

      {/* Bottom Save Button */}
      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-gray-500">
          Remember to save your changes before leaving this page.
        </p>

        <button
          type="submit"
          disabled={save.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {save.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}

          {save.isPending ? "Saving changes..." : "Save all settings"}
        </button>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  return (
    <AdminOnly>
      <SettingsInner />
    </AdminOnly>
  );
}