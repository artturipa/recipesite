import Head from "next/head";
import { GOOGLE_VERIFICATION, SITE_NAME, SITE_URL } from "lib/site";

export default function Seo({
  title,
  description,
  path,
  image = `${SITE_URL}/images/share.jpg`,
  type = "website",
  jsonLd,
  noindex,
}) {
  return (
    <Head>
      <title>{title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="icon" href="/favicon.ico" />
      {noindex && <meta name="robots" content="noindex" />}
      {description && <meta name="description" content={description} />}
      {path && <link rel="canonical" href={SITE_URL + path} />}
      {path && <meta property="og:url" content={SITE_URL + path} />}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:locale" content="fi_FI" />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      {GOOGLE_VERIFICATION && (
        <meta name="google-site-verification" content={GOOGLE_VERIFICATION} />
      )}
      {jsonLd && (
        <script
          type="application/ld+json"
          // "<" is escaped, so the text of a recipe cannot end the script.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </Head>
  );
}
