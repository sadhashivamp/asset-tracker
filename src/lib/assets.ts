import marketData from "@/data/assets.json";
import type { Asset, Currency } from "@/types/market";

const exchangeRates: Record<Currency, number> = marketData.exchangeRates;

export const assets: readonly Asset[] = marketData.assets;

export function findAsset(assetID: string): Asset | undefined {
  return assets.find((asset) => asset.id === assetID);
}

export function getBasePrice(asset: Asset, currency: Currency): number {
  return asset.basePriceUsd * exchangeRates[currency];
}
