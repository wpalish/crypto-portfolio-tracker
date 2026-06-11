import { useState } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { getTopCoins } from "./api/coingecko";
import { usePortfolioStore } from "./store/portfolioStore";
import { Coin } from "./types/crypto";
import { LineChart, Line, Tooltip, ResponsiveContainer } from "recharts";
const qc = new QueryClient();
function PortfolioApp() {
  const [tab, setTab] = useState<"portfolio"|"market">("portfolio");
  const { holdings } = usePortfolioStore();
  const { data: coins = [], isLoading } = useQuery<Coin[]>({ queryKey: ["coins"], queryFn: () => getTopCoins(), refetchInterval: 30000 });
  const getPrice = (id: string) => coins.find(c => c.id === id)?.current_price ?? 0;
  const totalValue = holdings.reduce((s, h) => s + h.amount * getPrice(h.coinId), 0);
  const totalCost = holdings.reduce((s, h) => s + h.amount * h.buyPrice, 0);
  const pnl = totalValue - totalCost;
  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">🪙 Crypto Portfolio</h1>
      <div className="flex gap-2 mb-6">
        {(["portfolio","market"] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg capitalize ${tab===t?"bg-indigo-600":"bg-gray-800"}`}>{t}</button>)}
      </div>
      {tab === "portfolio" && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-800 rounded-xl p-4"><div className="text-gray-400 text-sm">Total Value</div><div className="text-2xl font-bold">${totalValue.toLocaleString(undefined,{maximumFractionDigits:2})}</div></div>
            <div className="bg-gray-800 rounded-xl p-4"><div className="text-gray-400 text-sm">P&L</div><div className={`text-2xl font-bold ${pnl>=0?"text-green-400":"text-red-400"}`}>{pnl>=0?"+":""}{pnl.toFixed(2)}</div></div>
            <div className="bg-gray-800 rounded-xl p-4"><div className="text-gray-400 text-sm">ROI</div><div className={`text-2xl font-bold ${pnl>=0?"text-green-400":"text-red-400"}`}>{totalCost>0?((pnl/totalCost)*100).toFixed(2):0}%</div></div>
          </div>
          <div className="bg-gray-800 rounded-xl overflow-hidden">
            <table className="w-full"><thead><tr className="text-gray-400 text-sm border-b border-gray-700"><th className="p-3 text-left">Coin</th><th className="p-3 text-right">Amount</th><th className="p-3 text-right">Price</th><th className="p-3 text-right">Value</th><th className="p-3 text-right">P&L</th></tr></thead>
              <tbody>{holdings.map(h => { const price=getPrice(h.coinId); const val=h.amount*price; const p=val-h.amount*h.buyPrice; return (
                <tr key={h.coinId} className="border-b border-gray-700 hover:bg-gray-750">
                  <td className="p-3 font-semibold">{h.name} <span className="text-gray-400 text-xs uppercase">{h.symbol}</span></td>
                  <td className="p-3 text-right">{h.amount}</td>
                  <td className="p-3 text-right">${price.toLocaleString()}</td>
                  <td className="p-3 text-right">${val.toFixed(2)}</td>
                  <td className={`p-3 text-right ${p>=0?"text-green-400":"text-red-400"}`}>{p>=0?"+":""}{p.toFixed(2)}</td>
                </tr>); })}
            </tbody></table>
          </div>
        </>
      )}
      {tab === "market" && (
        <div className="bg-gray-800 rounded-xl overflow-hidden">
          {isLoading && <div className="p-8 text-center text-gray-400">Loading market data...</div>}
          <table className="w-full"><thead><tr className="text-gray-400 text-sm border-b border-gray-700"><th className="p-3 text-left">#</th><th className="p-3 text-left">Coin</th><th className="p-3 text-right">Price</th><th className="p-3 text-right">24h</th><th className="p-3 text-right">7d Chart</th></tr></thead>
            <tbody>{coins.slice(0,20).map((c,i) => (
              <tr key={c.id} className="border-b border-gray-700">
                <td className="p-3 text-gray-400">{i+1}</td>
                <td className="p-3 flex items-center gap-2"><img src={c.image} className="w-6 h-6" /><span className="font-semibold">{c.name}</span><span className="text-gray-400 text-xs uppercase">{c.symbol}</span></td>
                <td className="p-3 text-right">${c.current_price.toLocaleString()}</td>
                <td className={`p-3 text-right ${c.price_change_percentage_24h>=0?"text-green-400":"text-red-400"}`}>{c.price_change_percentage_24h?.toFixed(2)}%</td>
                <td className="p-3" style={{width:100}}>
                  <ResponsiveContainer width={80} height={30}><LineChart data={c.sparkline_in_7d?.price?.map((p,j)=>({p,j}))??[]}><Line type="monotone" dataKey="p" dot={false} stroke={c.price_change_percentage_24h>=0?"#22c55e":"#ef4444"} strokeWidth={1}/></LineChart></ResponsiveContainer>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
export default function App() { return <QueryClientProvider client={qc}><PortfolioApp /></QueryClientProvider>; }
