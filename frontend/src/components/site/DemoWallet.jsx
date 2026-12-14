import { createContext, useContext, useState } from "react";
import { WalletDialog } from "@/components/trade/WalletDialog";

const Ctx = createContext(() => {});

export const DemoWalletProvider = ({ children }) => {
  const [open, setOpen] = useState(false);
  return (
    <Ctx.Provider value={() => setOpen(true)}>
      {children}
      <WalletDialog open={open} onOpenChange={setOpen} />
    </Ctx.Provider>
  );
};

export const useDemoWallet = () => useContext(Ctx);
