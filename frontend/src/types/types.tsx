export interface Market {
  createdAt: string;
  eventId: string;
  id: string;
  resolution: string; // or "YES" | "NO" | null if union-typed
  status: string;     // or "OPEN" | "RESOLVED"
  title: string;
  totalIssued: string;
}

export interface EventItem {
  category: string;
  createdAt: string;
  creatorId: string;
  endTime: string;
  id: string;
  markets: Market[];
  title: string;
}

export interface OrderDetails {
    marketId : string,
    markettitle : string
}