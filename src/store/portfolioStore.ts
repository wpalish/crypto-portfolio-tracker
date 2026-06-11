import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Holding } from "../types/crypto";
interface Store { holdings: Holding[]; alerts: { coinId: string; price: number; direction: "above"|"below" }[]; addHolding: (h: Holding) => void; removeHolding: (id: string) => void; }
export const usePortfolioStore = create<Store>()(persist((set) => ({
  holdings: [{ coinId: "bitcoin", symbol: "BTC", name: "Bitcoin", amount: 0.5, buyPrice: 40000 }, { coinId: "ethereum", symbol: "ETH", name: "Ethereum", amount: 2, buyPrice: 2200 }],
  alerts: [],
  addHolding: (h) => set(s => ({ holdings: [...s.holdings, h] })),
  removeHolding: (id) => set(s => ({ holdings: s.holdings.filter(h => h.coinId !== id) })),
}), { name: "crypto-portfolio" }));
