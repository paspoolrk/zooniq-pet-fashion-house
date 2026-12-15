import { Helmet } from 'react-helmet-async';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  image?: string;
  type?: 'website' | 'product';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export function SeoHead({
  title,
  description,
  canonicalPath = '/',
  image = '/zooniq-splash.jpg',
  type = 'website',
  jsonLd,
}: SeoHeadProps) {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://zooniq.store';
  const canonicalUrl = `${origin}${canonicalPath}`;
  const fullImage = image.startsWith('http') ? image : `${origin}${image}`;
  const gscCode = import.meta.env.VITE_GSC_VERIFICATION;
  const isStaging =
    import.meta.env.VITE_APP_ENV === 'staging' ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('.pages.dev'));

  const schemas = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {isStaging && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={canonicalUrl} />
      {gscCode && <meta name="google-site-verification" content={gscCode} />}

      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:site_name" content="ZOONIQ — PET FASHION HOUSE" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullImage} />

      {schemas.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
