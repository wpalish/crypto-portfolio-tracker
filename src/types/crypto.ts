export interface Coin { id: string; symbol: string; name: string; image: string; current_price: number; market_cap: number; price_change_percentage_24h: number; sparkline_in_7d: { price: number[] }; }
export interface Holding { coinId: string; symbol: string; name: string; amount: number; buyPrice: number; }
