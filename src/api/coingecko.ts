import axios from "axios";
const BASE = "https://api.coingecko.com/api/v3";
export async function getTopCoins(vs = "usd", per_page = 50) {
  const { data } = await axios.get(`${BASE}/coins/markets`, { params: { vs_currency: vs, order: "market_cap_desc", per_page, page: 1, sparkline: true, price_change_percentage: "24h,7d" } });
  return data;
}
export async function getCoinHistory(id: string, days = 7) {
  const { data } = await axios.get(`${BASE}/coins/${id}/market_chart`, { params: { vs_currency: "usd", days, interval: "daily" } });
  return data.prices.map(([time, price]: [number, number]) => ({ time, price }));
}
