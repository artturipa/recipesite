import Head from "next/head";

const SITE = "https://www.lihaajaperunaa.net";

export default function Seo({ title, description, path, image }) {
  return (
    <Head>
      <title>{title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="description" content={description} />
      <link rel="canonical" href={SITE + path} />
      <link rel="icon" href="/favicon.ico" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={SITE + path} />
      <meta property="og:locale" content="fi_FI" />
      {/^https:/.test(image || "") && (
        <meta property="og:image" content={image} />
      )}
    </Head>
  );
}
