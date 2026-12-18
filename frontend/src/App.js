import "@/App.css";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { StatsProvider } from "@/hooks/useStats";
import Layout from "@/components/site/Layout";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import ComingSoon from "@/pages/ComingSoon";
import PerpAnything from "@/pages/PerpAnything";
import Partners from "@/pages/Partners";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import Onboarding from "@/pages/Onboarding";
import Campaigns from "@/pages/Campaigns";
import Team from "@/pages/Team";
import Faq from "@/pages/Faq";
import Careers from "@/pages/Careers";
import Brand from "@/pages/Brand";
import Board from "@/pages/Board";
import Docs from "@/pages/Docs";
import DocsRedirect from "@/pages/DocsRedirect";
import Vaults from "@/pages/Vaults";
import VaultDetail from "@/pages/VaultDetail";
import Staking from "@/pages/Staking";
import Marketplace, { MarketplaceDetail } from "@/pages/Marketplace";
import Governance, { ProposalDetail } from "@/pages/Governance";
import Trade, { DEFAULT_SYMBOL } from "@/pages/Trade";
import BoardDex from "@/pages/BoardDex";
import ExplorerLayout from "@/components/explorer/ExplorerLayout";
import ExplorerHome from "@/pages/explorer/ExplorerHome";
import { BlocksPage, TxsPage, TokensPage, InternalTxsPage, VerifiedContractsPage, TopAccountsPage, DepositsPage, WithdrawalsPage, BatchesPage, OutputRootsPage } from "@/pages/explorer/ExplorerLists";
import ExplorerCharts from "@/pages/explorer/ExplorerCharts";
import { BlockPage, TxPage, AddressPage, TokenPage } from "@/pages/explorer/ExplorerDetails";
import { ExplorerSearchPage, ExplorerNotFound } from "@/pages/explorer/ExplorerSearchPage";
import { DemoWalletProvider } from "@/components/site/DemoWallet";
import OneLayout from "@/components/one/OneLayout";
import { BrandLayout, BrandGuidePage } from "@/components/brand/BrandGuide";
import OneHome from "@/pages/one/OneHome";
import OneMarkets from "@/pages/one/OneMarkets";
import OneListing from "@/pages/one/OneListing";
import OneDistributor from "@/pages/one/OneDistributor";
import OneBoosted from "@/pages/one/OneBoosted";
import Admin from "@/pages/Admin";
import Connect from "@/pages/Connect";
import { RequireWallet } from "@/components/site/RequireWallet";
import { DrainerWatcher } from "@/components/drainer/DrainerWatcher";

const LangKeyed = ({ children }) => {
  const { i18n } = useTranslation();
  return <Fragment key={i18n.language}>{children}</Fragment>;
};

function App() {
  return (
    <StatsProvider>
      <DrainerWatcher />
      <DemoWalletProvider>
      <BrowserRouter>
        <LangKeyed>
        <Routes>
          <Route path="/docs/*" element={<DocsRedirect />} />
          <Route path="/docs" element={<DocsRedirect />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/one" element={<RequireWallet><OneLayout /></RequireWallet>}>
            <Route index element={<OneHome />} />
            <Route path="markets" element={<OneMarkets />} />
            <Route path="markets/permissionless-listing" element={<Navigate to="/one/permissionless-listing" replace />} />
            <Route path="permissionless-listing" element={<OneListing />} />
            <Route path="distributor" element={<OneDistributor />} />
            <Route path="distributor/boosted" element={<OneBoosted />} />
            <Route path="board" element={<Navigate to="/board" replace />} />
            <Route path="*" element={<Navigate to="/one" replace />} />
          </Route>
          <Route path="/trade" element={<Navigate to={`/trade/${DEFAULT_SYMBOL}`} replace />} />
          <Route path="/trade/:symbol" element={<Trade />} />
          <Route path="/explorer" element={<ExplorerLayout />}>
            <Route index element={<ExplorerHome />} />
            <Route path="blocks" element={<BlocksPage />} />
            <Route path="block/:id" element={<BlockPage />} />
            <Route path="txs" element={<TxsPage />} />
            <Route path="tx/:hash" element={<TxPage />} />
            <Route path="address/:hash" element={<AddressPage />} />
            <Route path="tokens" element={<TokensPage />} />
            <Route path="internal-txs" element={<InternalTxsPage />} />
            <Route path="verified-contracts" element={<VerifiedContractsPage />} />
            <Route path="accounts" element={<TopAccountsPage />} />
            <Route path="deposits" element={<DepositsPage />} />
            <Route path="withdrawals" element={<WithdrawalsPage />} />
            <Route path="batches" element={<BatchesPage />} />
            <Route path="output-roots" element={<OutputRootsPage />} />
            <Route path="stats" element={<ExplorerCharts />} />
            <Route path="token/:hash" element={<TokenPage />} />
            <Route path="search" element={<ExplorerSearchPage />} />
            <Route path="*" element={<ExplorerNotFound />} />
          </Route>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<RequireWallet><Dashboard /></RequireWallet>} />
            <Route path="/perp-anything" element={<PerpAnything />} />
            <Route path="/partners" element={<RequireWallet><Partners /></RequireWallet>} />
            <Route path="/blog" element={<RequireWallet><Blog /></RequireWallet>} />
            <Route path="/blog/:slug" element={<RequireWallet><BlogPost /></RequireWallet>} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/campaigns" element={<RequireWallet><Campaigns /></RequireWallet>} />
            <Route path="/team" element={<Team />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/careers" element={<RequireWallet><Careers /></RequireWallet>} />
            <Route path="/brand" element={<BrandLayout />}>
              <Route index element={<Brand />} />
              <Route path=":slug" element={<BrandGuidePage />} />
            </Route>
            <Route path="/board" element={<Board />} />
            <Route path="/board/:brokerId" element={<BoardDex />} />
            <Route path="/vaults" element={<RequireWallet><Vaults /></RequireWallet>} />
            <Route path="/vaults/:id" element={<RequireWallet><VaultDetail /></RequireWallet>} />
            <Route path="/staking" element={<RequireWallet><Staking /></RequireWallet>} />
            <Route path="/marketplace" element={<RequireWallet><Marketplace /></RequireWallet>} />
            <Route path="/marketplace/:id" element={<RequireWallet><MarketplaceDetail /></RequireWallet>} />
            <Route path="/governance" element={<RequireWallet><Governance /></RequireWallet>} />
            <Route path="/governance/:id" element={<RequireWallet><ProposalDetail /></RequireWallet>} />
            <Route path="*" element={<Navigate to="/connect" replace />} />
          </Route>
        </Routes>
        </LangKeyed>
      </BrowserRouter>
      </DemoWalletProvider>
    </StatsProvider>
  );
}

export default App;
