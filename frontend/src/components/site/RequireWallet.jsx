import { Navigate, useLocation } from "react-router-dom";
import { useAppKitAccount } from "@reown/appkit/react";

export const RequireWallet = ({ children }) => {
  const { isConnected } = useAppKitAccount();
  const { pathname } = useLocation();
  if (isConnected) return children;
  return <Navigate to="/connect" replace state={{ from: pathname }} />;
};
