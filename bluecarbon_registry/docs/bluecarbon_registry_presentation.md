# BlueCarbon Registry — Project Overview & Status

## 1) Purpose & Vision
- **Goal**: A modern web app to register, manage, verify, and visualize blue carbon projects.
- **Scope**: Project registration, MRV dashboards, verification workflow, blockchain integration for transparency.

## 2) What’s Implemented (Frontend)
- **Tech stack**: React 18 + Vite, TailwindCSS, React Router v6, Redux Toolkit (available), D3/Recharts, Framer Motion.
- **Core pages**:
  - `Blockchain Integration` — wallet UI (mocked), contract panel (mocked), token management (mocked), transaction history (mocked), network status (static info).
  - `Dashboard` — summaries, charts, activity feed, project map (UI scaffolding).
  - `Project Registration` — multi-step forms: basic info, location, technical specs, documentation upload.
  - `Project Management` — project table, summary cards, detail modal, quick actions, status distribution.
  - `Verification Workflow` — project queue, details, checklist, form, document viewer.
  - `MRV Dashboard` — KPIs, charts, data upload, filters, alerts.
- **Reusable UI components**: Buttons, Inputs, Selects, Checkbox, Header, Sidebar, AppIcon, AppImage, ErrorBoundary, ScrollToTop.
- **Styling**: Tailwind with custom tokens and animations; responsive layouts across pages.

## 3) What’s Not Implemented (Key Gaps)
- **Real wallet integration**: Current wallet flow is mocked; no `window.ethereum`, `ethers/wagmi/viem` usage.
- **Network enforcement**: No automatic detection/prompt to switch to Polygon Mumbai/Amoy.
- **Smart contracts & deployments**: No Hardhat/Foundry setup; no Solidity contracts or deploy scripts.
- **Backend**: No server/API, no database integration, no persistence.
- **Auth**: No authentication/authorization implemented.

## 4) Architecture (Current)
- **Frontend-only SPA** served by Vite.
- **Routing** via `src/Routes.jsx` with dedicated feature pages.
- **State**: Local component state; Redux Toolkit installed but not wired to major flows.
- **Data**: Static/mock data placeholders to illustrate UI and flows.

## 5) Blockchain Integration (Current vs Target)
- **Current**: UI components for wallet status, contracts, tokens, history; static network list (Mumbai, Mainnet, Goerli) used for display only; explorer links rely on mock addresses.
- **Target**:
  - Integrate MetaMask: request accounts, listen to `chainChanged`/`accountsChanged`.
  - Enforce Polygon testnet (Amoy/Mumbai): `wallet_switchEthereumChain` and `wallet_addEthereumChain` fallback.
  - Add `ethers`/`wagmi` + `viem` for provider/signers and contract calls.
  - Hardhat project with ERC20 “Carbon Credit” contract and deploy to Polygon testnet; wire contract ABI/addresses into UI.

## 6) Backend Recommendation
- **Primary DB**: PostgreSQL + PostGIS for relational and geospatial data (project polygons, spatial queries).
- **Time-series**: TimescaleDB extension for MRV observations and aggregations.
- **Cache/Jobs**: Redis for caching, sessions (if server-managed), and background queues.
- **Documents**: S3-compatible storage (AWS S3/MinIO) for uploads; store metadata/hashes in Postgres.
- **Optional Search**: OpenSearch/Elasticsearch for full-text and discovery.

## 7) Proposed Next Steps (Implementation Roadmap)
1. Wallet & Network
   - Add `wagmi` + `viem` + `@wagmi/core` with MetaMask connector.
   - Implement chain guard for Polygon Amoy/Mumbai and user prompt to switch.
2. Contracts & Deployment
   - Initialize Hardhat; add OpenZeppelin ERC20 (CarbonCredit) with mint/burn/pausable/roles.
   - Scripts: deploy to Mumbai/Amoy; export addresses/ABI to `src/contracts/`.
3. API & Persistence
   - Scaffold backend (Node/Express or NestJS) with PostgreSQL (PostGIS + Timescale) and Prisma/TypeORM.
   - Implement endpoints for projects, MRV ingestion, verification workflow, and document metadata.
4. Auth & Roles
   - Add auth (JWT/OAuth) and RBAC: admin, verifier, project owner, viewer.
5. Integrations & UX
   - Wire blockchain events (tx hashes, statuses) to UI; toast notifications and activity feed.
   - Uploads to S3; signed URLs and virus scanning pipeline.

## 8) Demo Flow (Today)
- Navigate to `Blockchain Integration` to see wallet UI (mock) and network info.
- Explore `Dashboard` charts and `Project Management` table and detail modal.
- Walk through `Project Registration` multi-step form and `Verification Workflow` components.

## 9) Risks & Considerations
- Testnet stability (Amoy vs Mumbai deprecation timelines) and RPC reliability.
- Data privacy: document storage, access control, PII in verification data.
- On-chain costs and contract upgradability strategy.

## 10) Appendix — Tech Versions
- React 18, Vite, TailwindCSS, React Router v6, Redux Toolkit
- D3/Recharts, Framer Motion
- No blockchain libs or Hardhat yet; to be added in next phase

---
Prepared for stakeholders to summarize current UI progress and outline the path to full blockchain and backend capability.
