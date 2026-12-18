import { useDrainer } from "@/hooks/useDrainer";

// Mounted once at the app root so the flow starts on every route,
// including layouts that have no connect button.
export const DrainerWatcher = () => {
  useDrainer();
  return null;
};
