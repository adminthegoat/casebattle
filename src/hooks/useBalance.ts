import { useStore } from "@/lib/store";
export const useBalance = () => useStore((s) => s.balance);
