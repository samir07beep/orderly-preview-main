import { ArrowUpRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EXCHANGES, slug } from "@/lib/links";

export const BuyOrderDialog = ({ children }) => (
  <Dialog>
    <DialogTrigger asChild>{children}</DialogTrigger>
    <DialogContent data-testid="buy-order-dialog" className="max-w-[440px] rounded-[24px] border-white/10 bg-[#130e1d] text-white">
      <DialogTitle className="font-display text-[26px] font-bold">Buy ORDER</DialogTitle>
      <DialogDescription className="text-white/60">Select an exchange to purchase ORDER tokens.</DialogDescription>
      <ul className="mt-2 space-y-2">
        {EXCHANGES.map((x) => (
          <li key={x.name}>
            <a
              href={x.href}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`buy-order-${slug(x.name)}`}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-colors hover:border-[#9c75ff] hover:bg-white/[0.06]"
            >
              <span className="flex items-center gap-3">
                <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white/10">
                  {x.logo ? <img src={x.logo} alt="" className="h-full w-full object-contain" /> : <span className="font-display font-bold">{x.name[0]}</span>}
                </span>
                <span>
                  <span className="block font-display font-semibold">{x.name}</span>
                  <span className="block text-[12px] text-white/50">{x.chain}</span>
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-white/60" />
            </a>
          </li>
        ))}
      </ul>
    </DialogContent>
  </Dialog>
);
