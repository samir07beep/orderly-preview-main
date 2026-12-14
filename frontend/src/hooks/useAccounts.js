import { useApi } from "@/hooks/useApi";

export const fmtAccounts = (y) => (typeof y !== "number" ? "—" : y >= 1e6 ? `${(y / 1e6).toFixed(2)}M` : y.toLocaleString("en-US"));

export const useAccounts = () => {
  const { data } = useApi("/accounts/total");
  return { value: fmtAccounts(data?.total_accounts), data };
};
