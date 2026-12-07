import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiDelete, apiGet, apiPut, errorMessage } from '@/libs/api';
import { AdminOnly } from '@/components/admin/AdminLayout';
import {
  Field,
  PageHeader,
  Panel,
  goldBtn,
  inputCls,
  textareaCls
} from '@/components/admin/Field';

const DEFAULT_OG_IMAGE = '/og-image.png';

const blank = {
  path: '/',
  pageKey: '',
  title: '',
  description: '',
  focusKeywords: [],
  metaKeywords: [],
  canonicalUrl: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  twitterTitle: '',
  twitterDescription: '',
  twitterImage: '',
  schema: {
    '@context': 'https://schema.org',
    '@type': 'WebPage'
  },
  noindex: false
};

function SeoInner() {
  const qc = useQueryClient();

  const pages = useQuery({
    queryKey: ['seo-pages'],
    queryFn: () => apiGet('/admin/seo/pages')
  });

  const tags = useQuery({
    queryKey: ['seo-tags'],
    queryFn: () => apiGet('/admin/seo/tags')
  });

  const [form, setForm] = useState(blank);

  const [tagForm, setTagForm] = useState({
    head_html: '',
    body_html: ''
  });

  useEffect(() => {
    if (tags.data) {
      setTagForm({
        head_html: tags.data.head_html || '',
        body_html: tags.data.body_html || ''
      });
    }
  }, [tags.data]);

  const isDynamicPage = /^\/(story|stories|post|posts)\//i.test(
    form.path || ''
  );

  const previewImage =
    form.ogImage ||
    (!isDynamicPage ? DEFAULT_OG_IMAGE : '');

  const save = useMutation({
    mutationFn: () => apiPut('/admin/seo/pages', form),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['seo-pages'] });
      toast.success('SEO page saved');
    },

    onError: e => toast.error(errorMessage(e))
  });

  const seed = useMutation({
    mutationFn: () => apiGet('/admin/seo/seed'),

    onSuccess: r => {
      qc.invalidateQueries({ queryKey: ['seo-pages'] });
      toast.success(`${r.seeded} normal pages seeded`);
    },

    onError: e => toast.error(errorMessage(e))
  });

  const remove = useMutation({
    mutationFn: path =>
      apiDelete(
        `/admin/seo/pages/${encodeURIComponent(
          path.replace(/^\//, '')
        )}`
      ),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['seo-pages'] });
      toast.success('SEO entry deleted');
    }
  });

  const saveTags = useMutation({
    mutationFn: () => apiPut('/admin/seo/tags', tagForm),

    onSuccess: () => toast.success('Tracking tags saved')
  });

  const field = (key, label, help = '') => (
    <Field label={label} help={help}>
      <input
        className={inputCls}
        value={form[key] ?? ''}
        onChange={e =>
          setForm({
            ...form,
            [key]: e.target.value
          })
        }
      />
    </Field>
  );

  const area = (key, label, help = '') => (
    <Field label={label} help={help}>
      <textarea
        rows={3}
        className={textareaCls}
        value={
          Array.isArray(form[key])
            ? form[key].join(', ')
            : typeof form[key] === 'object'
              ? JSON.stringify(form[key], null, 2)
              : form[key] || ''
        }
        onChange={e => {
          let v = e.target.value;

          if (
            ['focusKeywords', 'metaKeywords'].includes(key)
          ) {
            v = v
              .split(',')
              .map(x => x.trim())
              .filter(Boolean);
          } else if (key === 'schema') {
            try {
              v = JSON.parse(v);
            } catch {
              return;
            }
          }

          setForm({
            ...form,
            [key]: v
          });
        }}
      />
    </Field>
  );

  return (
    <div className="space-y-6">

      <PageHeader
        eyebrow="Search visibility"
        title="SEO Manager"
        actions={
          <button
            className={goldBtn}
            type="button"
            onClick={() => seed.mutate()}
            disabled={seed.isPending}
          >
            {seed.isPending ? 'Seeding...' : 'Seed normal pages'}
          </button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">

        <Panel
          title="Page SEO"
          description="Manage normal routes and dynamic page metadata."
        >

          <form
            className="space-y-4"
            onSubmit={e => {
              e.preventDefault();
              save.mutate();
            }}
          >

            <div className="grid gap-4 sm:grid-cols-2">
              {field('path', 'Page path', 'Example: /, /news, /story/post-slug')}
              {field('pageKey', 'Page key')}
            </div>

            {field('title', 'Meta title')}

            {area('description', 'Meta description')}

            <div className="grid gap-4 sm:grid-cols-2">
              {area('focusKeywords', 'Focus keywords', 'Comma-separated; typically 3–4.')}
              {area('metaKeywords', 'Meta keywords', 'Comma-separated; typically 20–25.')}
            </div>

            {field('canonicalUrl', 'Canonical URL')}

            <div className="grid gap-4 sm:grid-cols-2">

              {field('ogTitle', 'Open Graph title')}

              {field('ogDescription', 'Open Graph description')}

              {field(
                'ogImage',
                'Open Graph image URL',
                '1200 × 630 px recommended.'
              )}

              {field('twitterImage', 'Twitter image URL')}

            </div>

            {/* OG IMAGE PREVIEW */}

            <div className="rounded-xl border border-hairline bg-black/20 p-4 space-y-3">

              <div className="flex items-center justify-between flex-wrap gap-2">

                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Open Graph Image Preview
                  </h3>

                  <p className="text-xs text-zinc-500 mt-1">
                    {form.ogImage
                      ? 'Custom SEO image'
                      : isDynamicPage
                        ? 'Dynamic page image'
                        : 'Default image used for all normal pages'}
                  </p>
                </div>

                <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                  1200 × 630 px
                </span>

              </div>

              {previewImage ? (

                <div className="overflow-hidden rounded-lg border border-hairline bg-zinc-900">

                  <img
                    src={previewImage}
                    alt="Open Graph Preview"
                    className="w-full aspect-[1200/630] object-cover"
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />

                </div>

              ) : (

                <div className="flex aspect-[1200/630] items-center justify-center rounded-lg border border-dashed border-hairline text-sm text-zinc-500">
                  No OG image available
                </div>

              )}

              {!form.ogImage && !isDynamicPage && (
                <p className="text-xs text-green-400">
                  ✓ Default image: public/og-image.png
                </p>
              )}

            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {field('twitterTitle', 'Twitter title')}
              {field('twitterDescription', 'Twitter description')}
            </div>

            {area('schema', 'JSON-LD schema', 'Enter valid JSON.')}

            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={!!form.noindex}
                onChange={e =>
                  setForm({
                    ...form,
                    noindex: e.target.checked
                  })
                }
              />
              Noindex this page
            </label>

            <button
              className={goldBtn}
              disabled={save.isPending}
            >
              {save.isPending ? 'Saving...' : 'Save SEO'}
            </button>

            <button
              type="button"
              className="ml-2 rounded border border-hairline px-4 py-2 text-sm"
              onClick={() => setForm(blank)}
            >
              New / Clear
            </button>

          </form>

        </Panel>

        {/* SAVED PAGES */}

        <Panel
          title="Saved pages"
          description="Select an entry to edit."
        >

          <div className="max-h-[680px] space-y-2 overflow-auto">

            {(pages.data || []).map(p => (

              <div
                key={p.path}
                className="flex items-center gap-2 rounded border border-hairline p-3"
              >

                <button
                  className="min-w-0 flex-1 text-left"
                  onClick={() => setForm({ ...blank, ...p })}
                >

                  <span className="block truncate text-sm text-white">
                    {p.path}
                  </span>

                  <span className="block truncate text-xs text-zinc-500">
                    {p.title}
                  </span>

                </button>

                <button
                  className="text-xs text-red-400"
                  onClick={() => remove.mutate(p.path)}
                >
                  Delete
                </button>

              </div>

            ))}

            {!pages.data?.length && (
              <p className="text-sm text-zinc-500">
                No SEO pages yet. Run the seed to create normal pages.
              </p>
            )}

          </div>

        </Panel>

      </div>

      {/* GOOGLE TAGS */}

      <Panel
        title="Google tags & analytics"
        description="Manage Google Tag Manager, Search Console and Analytics snippets."
      >

        <div className="grid gap-4 md:grid-cols-2">

          <Field label="Head HTML tags">
            <textarea
              className={textareaCls}
              rows={6}
              value={tagForm.head_html}
              onChange={e =>
                setTagForm({
                  ...tagForm,
                  head_html: e.target.value
                })
              }
              placeholder="Google verification / GTM head snippet"
            />
          </Field>

          <Field label="Body HTML tags">
            <textarea
              className={textareaCls}
              rows={6}
              value={tagForm.body_html}
              onChange={e =>
                setTagForm({
                  ...tagForm,
                  body_html: e.target.value
                })
              }
              placeholder="GTM noscript body snippet"
            />
          </Field>

        </div>

        <button
          className={goldBtn}
          onClick={() => saveTags.mutate()}
          disabled={saveTags.isPending}
        >
          Save tags
        </button>

      </Panel>

      <p className="text-xs text-zinc-500">
        Sitemap: /sitemap.xml · Robots: /robots.txt · HTML renderer: /seo/render?path=/your-route
      </p>

    </div>
  );
}

export default function SeoManager() {
  return (
    <AdminOnly>
      <SeoInner />
    </AdminOnly>
  );
}