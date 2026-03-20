import useSWR from 'swr';
import { MarketSnapshot, TradingMode } from '@/lib/types';

const fetcher = (url: string) => fetch(url).then(res => {
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
});

export function useMarketData(mode: TradingMode) {
  const { data, error, isLoading, isValidating, mutate } = useSWR<MarketSnapshot>(
    `/api/market-data?mode=${mode}`,
    fetcher,
    {
      refreshInterval: 45000,
      revalidateOnFocus: true,
      dedupingInterval: 10000,
    }
  );

  return {
    data,
    error,
    isLoading,
    isRefreshing: isValidating && !isLoading,
    refresh: () => mutate(),
  };
}
