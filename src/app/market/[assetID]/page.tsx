import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssetTracker } from "@/components/AssetTracker";
import { assets, findAsset } from "@/lib/assets";
import { marketPath } from "@/lib/site";

interface MarketPageProps {
  params: Promise<{ assetID: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return assets.map(({ id }) => ({ assetID: id }));
}

export async function generateMetadata({
  params,
}: MarketPageProps): Promise<Metadata> {
  const asset = findAsset((await params).assetID);
  if (!asset) return {};

  const title = `${asset.name} (${asset.id}) price tracker`;
  const description = `Follow a simulated ${asset.name} price with a live chart, session high and low, and price alerts.`;
  const url = marketPath(asset.id);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website" },
  };
}

/** Server Component shell. Only AssetTracker ships as client code. */
export default async function MarketPage({ params }: MarketPageProps) {
  const asset = findAsset((await params).assetID);
  if (!asset) notFound();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${asset.name} (${asset.id}) price tracker`,
    about: { "@type": "Thing", name: asset.name },
  };

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Link href="/" className="text-indigo-700 underline">
        All markets
      </Link>
      <header>
        <h1 className="text-3xl font-bold">
          {asset.name} ({asset.id})
        </h1>
        <p className="mt-1 text-slate-600">
          Prices are simulated for this demo. They are not real market data.
        </p>
      </header>
      <AssetTracker key={asset.id} assetID={asset.id} />
    </main>
  );
}
