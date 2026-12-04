import { useEffect, useSyncExternalStore } from "react";
import { api, useData } from "./data";
import type { TradeListKind, TradeLists } from "./trades";

type State = { userId: string | null; lists: TradeLists | null; busy: boolean; failed: boolean };
let state: State = { userId: null, lists: null, busy: false, failed: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((listener) => listener()); };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export async function refreshTradeLists() {
  const userId = state.userId;
  if (!userId) return;
  try {
    const lists = await api.tradeLists();
    if (state.userId === userId) set({ lists, failed: false });
  } catch { if (state.userId === userId) set({ failed: true }); }
}

export async function setTradeList(playerId: string, kind: TradeListKind, enabled: boolean) {
  if (!state.userId || state.busy) return;
  const userId = state.userId;
  set({ busy: true });
  try {
    const lists = await api.setTradeList(playerId, kind, enabled);
    if (state.userId === userId) set({ lists });
  } finally {
    if (state.userId === userId) set({ busy: false });
  }
}

export function useMyTradeLists() {
  const { me } = useData();
  const userId = me?.id ?? null;
  useEffect(() => {
    if (state.userId === userId) return;
    set({ userId, lists: null, busy: false, failed: false });
    if (userId) void refreshTradeLists();
  }, [userId]);
  const current = useSyncExternalStore(subscribe, () => state);
  return current.userId === userId ? current : { userId, lists: null, busy: false, failed: false };
}
