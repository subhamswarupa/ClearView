# ClearView — AI-Powered Agentic Business Intelligence & Decision Support Platform

> **Positioning:** "See your business clearly. Understand what is changing. Make smarter decisions."  
> **Hackathon Context:** NIRMAN 2026 · Open Innovation · Silicon University, Bhubaneswar  
> **Team:** Team TATVIX (Sreyans Mohapatra, Bijeta Panigrahi, Piya Pratyasha Mohanty, Arush Sahoo, Subham Swarupa Patra)

---

## 1. Overview

**ClearView** is an intelligent business decision platform engineered for small and medium-sized manufacturing enterprises (SMEs) in India. 

Rather than functioning as another generic AI chatbot or passive inventory dashboard, ClearView maintains a **living Business Digital Twin** that models internal business dependencies (Suppliers → Raw Materials → Products → Production Lines → Customer Commitments). It ingests a common broadcast of external market, weather, and regulatory intelligence, executes **deterministic Python calculation services** to forecast stockouts and exposures, and provides **auditable, evidence-backed recommendations** with full human approval controls and a bilingual (English + Hindi) voice assistant (Whisper STT / Piper TTS).

---

## 2. Technology Stack

- **Framework:** React 18 + Vite 5 + TypeScript
- **Styling:** Tailwind CSS with strict CSS custom property design tokens
- **Icons:** Lucide React
- **Visualizations:** Recharts (responsive time-series area charts with stockout threshold markers)
- **Voice Intelligence:** Whisper STT & Piper TTS interfaces with Web Speech API integration
- **Architecture:** Local-first Broadcast-and-Match privacy model

---

## 3. Getting Started

### Prerequisites

- Node.js (v18+ or v20+)
- npm or pnpm

### Installation

```bash
# Clone the repository and navigate into the project directory
cd ClearView

# Install project dependencies
npm install
```

### Running the Development Server

```bash
# Start the local Vite development server
npm run dev
```

Visit `http://localhost:3000` (or the port specified in terminal) in your browser.

### Building for Production

```bash
npm run build
```

The compiled, type-checked production bundle will be generated in the `dist/` directory.

---

## 4. Customization Guide

### A. How to Change the Product Name
The platform strictly uses the name **ClearView**. If you need to rebrand or customize the title:
1. Update `index.html` (`<title>` and meta tags).
2. Update the brand text and logo in `src/components/Navbar/Navbar.tsx` and `src/components/Footer/Footer.tsx`.
3. Update brand labels in `src/hooks/useLanguage.tsx` (translations dictionary).
4. Update workspace titles in `src/components/AppShellPreview/Sidebar.tsx`.

### B. How to Change the Colour Palette
All colors are centralized via CSS custom properties in `src/styles/tokens.css` and referenced in `tailwind.config.js`:

```css
:root {
  --bg: #0B1220;           /* Background */
  --surface: #111A2E;      /* Surface cards */
  --elevated: #16223A;     /* Elevated elements */
  --border: #24324D;       /* Structural borders */

  --primary: #2563EB;      /* Primary Blue */
  --primary-hover: #1D4ED8;
  --link: #60A5FA;         /* Link blue */

  --ai: #8B5CF6;           /* AI accent violet */
  --ai-text: #A78BFA;

  --success: #22C55E;      /* Healthy / Verified */
  --warning: #F59E0B;      /* Warning / Caution */
  --danger: #EF4444;       /* High Risk / Stockout */

  --text: #E6EDF7;         /* Primary text */
  --text-muted: #9FB0C9;   /* Secondary muted */
  --text-faint: #7A8BA8;   /* Faint labels */
}
```
Modify these variables in `src/styles/tokens.css` to update the entire application styling consistently.

### C. How to Update Mock Dashboard Data
All synthetic business data is isolated in `src/data/`:
- `src/data/mockDashboard.ts`: Contains inventory table (`materialsInventory`), production lines (`productionLines`), and KPI figures (`overviewStats`, `criticalAlert`).
- `src/data/mockIntelligence.ts`: Contains the synthetic broadcast event feed (`mockIntelligenceEvents`) with verification statuses (`verified`, `unverified`, `contradicted`).
- `src/data/mockRecommendations.ts`: Contains recommendation cards, calculation traces, and multi-option comparisons.
- `src/data/mockScenario.ts`: Contains the 4-step live scenario data and forecasting time-series array.

### D. How to Add New Feature Sections
1. Create your feature component in `src/components/FeatureShowcase/` or as a top-level component.
2. In `src/components/FeatureShowcase/FeatureShowcase.tsx`, append your new section using the alternating two-column pattern:
   - Explanatory copy (Eyebrow pill, H2 headline, description, benefit bullets, action button) on one side.
   - Interactive UI mockup or chart on the opposite side.
3. Add the section ID to the navigation list in `src/components/Navbar/Navbar.tsx` so the smooth scrollspy highlights it automatically.

### E. How to Reuse the Application Shell for Future `/app/*` Routes
The application shell preview in `src/components/AppShellPreview/` is designed as a standalone modular architecture:
- `Sidebar.tsx`: Fully collapsible navigation drawer with workspace switcher, badges, and gateway connection status.
- `Topbar.tsx`: Search bar, breadcrumbs, notifications, and AI action trigger.
- `ConversationDock.tsx`: Persistent dock supporting push-to-talk voice input and context indicators.
- `EvidenceDrawer.tsx`: Expandable drawer showing Sources, Calculations, and Assumptions.
- `DashboardOverview.tsx`: The primary overview layout.

To integrate with React Router or Next.js App Router for full `/app/*` paths:
```tsx
import { Sidebar } from '@/components/AppShellPreview/Sidebar';
import { Topbar } from '@/components/AppShellPreview/Topbar';
import { ConversationDock } from '@/components/AppShellPreview/ConversationDock';
import { EvidenceDrawer } from '@/components/AppShellPreview/EvidenceDrawer';

export default function AppLayout({ children }) {
  return (
    <div className="flex h-screen bg-[#0B1220]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
        <ConversationDock />
      </div>
      <EvidenceDrawer />
    </div>
  );
}
```

---

## 5. Privacy & Architectural Integrity

- **Broadcast-and-Match Architecture:** The cloud publishes external events broadly; local ClearView matches them against the private Business Twin.
- **Zero Cloud Leakage by Default:** Proprietary BOMs, exact stock quantities, supplier rates, and customer orders never leave the local environment.
- **Auditable Calculation Trace:** Numbers are produced by deterministic formulas, never hallucinated by large language models.
- **Human Approval Authority:** Financial and operational actions (such as generating purchase orders) require explicit human sign-off.

---

## 6. License & Disclaimer

© 2026 Team TATVIX. Built for the NIRMAN 2026 Hackathon.  
*All figures, supplier names, and business events displayed are illustrative synthetic demonstration data.*
