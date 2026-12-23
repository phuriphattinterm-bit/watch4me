export interface Channel {
    id: string;
    name: string;
    url: string;
}

export interface Watchlist {
    id: string;
    name: string;
    channels: Channel[];
}

export interface AppStorage {
    activeWatchlistId: string | null;
    watchlists: Watchlist[];
}