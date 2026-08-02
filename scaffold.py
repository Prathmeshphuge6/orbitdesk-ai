import os
import json

base_dir = r"C:\Users\Prathamesh\.gemini\antigravity\scratch\local-ai-support-agent\frontend"

files = {
    "package.json": json.dumps({
        "name": "orbitdesk-frontend",
        "version": "0.1.0",
        "private": True,
        "scripts": {
            "dev": "next dev",
            "build": "next build",
            "start": "next start",
            "lint": "next lint"
        },
        "dependencies": {
            "next": "15.0.0",
            "react": "^18.2.0",
            "react-dom": "^18.2.0",
            "lucide-react": "^0.300.0",
            "next-themes": "^0.2.1",
            "clsx": "^2.1.1",
            "tailwind-merge": "^2.3.0",
            "@radix-ui/react-slot": "^1.0.2",
            "@radix-ui/react-tooltip": "^1.0.7",
            "@radix-ui/react-dropdown-menu": "^2.0.6",
            "@radix-ui/react-avatar": "^1.0.4",
            "@radix-ui/react-dialog": "^1.0.5",
            "@radix-ui/react-scroll-area": "^1.0.5",
            "@radix-ui/react-separator": "^1.0.3",
            "class-variance-authority": "^0.7.0"
        },
        "devDependencies": {
            "typescript": "^5",
            "@types/node": "^20",
            "@types/react": "^18",
            "@types/react-dom": "^18",
            "postcss": "^8",
            "tailwindcss": "^3.4.1",
            "eslint": "^8",
            "eslint-config-next": "15.0.0"
        }
    }, indent=2),
    "tsconfig.json": json.dumps({
        "compilerOptions": {
            "target": "es5",
            "lib": ["dom", "dom.iterable", "esnext"],
            "allowJs": True,
            "skipLibCheck": True,
            "strict": True,
            "noEmit": True,
            "esModuleInterop": True,
            "module": "esnext",
            "moduleResolution": "bundler",
            "resolveJsonModule": True,
            "isolatedModules": True,
            "jsx": "preserve",
            "incremental": True,
            "plugins": [{"name": "next"}],
            "paths": {"@/*": ["./*"]}
        },
        "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
        "exclude": ["node_modules"]
    }, indent=2),
    "tailwind.config.ts": """import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg-primary)",
        surface: "var(--bg-surface)",
        foreground: "var(--text-primary)",
        muted: "var(--text-muted)",
        border: "var(--border-subtle)",
        primary: "var(--color-info)",
        hover: "var(--bg-hover)",
        selected: "var(--bg-selected)",
      },
      borderRadius: {
        none: "var(--radius-none)",
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        full: "var(--radius-full)",
      },
      boxShadow: {
        1: "var(--elevation-1)",
        2: "var(--elevation-2)",
      }
    },
  },
  plugins: [],
};
export default config;
""",
    "postcss.config.mjs": """export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
""",
    "lib/utils.ts": """import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
""",
    "app/globals.css": """@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --bg-primary: #FFFFFF;
    --bg-surface: #FAFAFA;
    --text-primary: #171717;
    --text-muted: #737373;
    --border-subtle: #E5E5E5;
    
    --color-success: #059669;
    --color-warning: #D97706;
    --color-error: #DC2626;
    --color-info: #2563EB;
    
    --bg-hover: #F5F5F5;
    --bg-selected: #E5E5E5;

    --radius-none: 0px;
    --radius-sm: 4px;
    --radius-md: 6px;
    --radius-lg: 8px;
    --radius-full: 9999px;

    --elevation-0: none;
    --elevation-1: 0 1px 2px rgba(0,0,0,0.05);
    --elevation-2: 0 10px 30px rgba(0,0,0,0.15);
  }

  .dark {
    --bg-primary: #0A0A0A;
    --bg-surface: #141414;
    --text-primary: #EDEDED;
    --text-muted: #A3A3A3;
    --border-subtle: #262626;
    
    --bg-hover: #1F1F1F;
    --bg-selected: #2E2E2E;
  }
}

body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  overflow: hidden; /* App shell prevents scrolling */
}
""",
    "app/layout.tsx": """import type { Metadata } from "next";
import { ThemeProvider } from "@/providers/ThemeProvider";
import ShellLayout from "@/components/layout/ShellLayout";
import "./globals.css";

export const metadata: Metadata = {
  title: "OrbitDesk AI",
  description: "Enterprise AI Support Assistant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased h-screen w-screen overflow-hidden">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ShellLayout>
            {children}
          </ShellLayout>
        </ThemeProvider>
      </body>
    </html>
  );
}
""",
    "app/page.tsx": """import Onboarding from "@/components/workspace/Onboarding";
import PromptInput from "@/components/workspace/PromptInput";

export default function Home() {
  return (
    <div className="flex flex-col h-full relative max-w-[800px] mx-auto w-full">
      <div className="flex-1 overflow-y-auto pt-8 pb-32 px-8">
        <Onboarding />
      </div>
      <div className="absolute bottom-6 left-0 right-0 px-8">
        <PromptInput />
      </div>
    </div>
  );
}
""",
    "providers/ThemeProvider.tsx": """"use client";
import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { type ThemeProviderProps } from "next-themes/dist/types";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
""",
    "components/layout/ShellLayout.tsx": """import React from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import InsightsPanel from "@/components/insights/InsightsPanel";

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <div className="flex-1 flex overflow-hidden">
          <main className="flex-1 relative bg-background border-r border-border">
            {children}
          </main>
          <InsightsPanel />
        </div>
      </div>
    </div>
  );
}
""",
    "components/layout/Sidebar.tsx": """import React from "react";
import { MessageSquare, Library, CheckCircle, BarChart, Settings, LayoutDashboard } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="w-[260px] flex-shrink-0 bg-surface border-r border-border flex flex-col hidden md:flex">
      <div className="h-14 flex items-center px-4 border-b border-border font-semibold tracking-tight">
        OrbitDesk AI
      </div>
      <div className="p-3 flex-1 flex flex-col gap-1">
        <NavItem icon={<LayoutDashboard size={16} />} label="Dashboard" />
        <NavItem icon={<MessageSquare size={16} />} label="AI Workspace" active />
        <NavItem icon={<Library size={16} />} label="Knowledge Explorer" />
        <NavItem icon={<CheckCircle size={16} />} label="Resolved Cases" />
        <NavItem icon={<BarChart size={16} />} label="Evaluation" />
      </div>
      <div className="p-4 border-t border-border flex items-center gap-3 text-sm">
        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
        <span className="text-muted">System Healthy</span>
      </div>
    </aside>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors ${active ? 'bg-selected font-medium text-foreground' : 'text-muted hover:bg-hover hover:text-foreground'}`}>
      {icon}
      {label}
    </button>
  );
}
""",
    "components/layout/Topbar.tsx": """import React from "react";
import { Search, Bell, User } from "lucide-react";

export default function Topbar() {
  return (
    <header className="h-14 flex-shrink-0 bg-background border-b border-border flex items-center justify-between px-6">
      <div className="text-sm text-muted">
        OrbitDesk <span className="mx-2">/</span> AI Workspace
      </div>
      
      <button className="flex items-center gap-2 px-3 py-1.5 border border-border rounded-md w-60 text-sm text-muted hover:bg-hover transition-colors">
        <Search size={14} />
        <span className="flex-1 text-left">Search...</span>
        <kbd className="text-xs border border-border px-1.5 rounded bg-surface">⌘K</kbd>
      </button>

      <div className="flex items-center gap-4">
        <button className="text-muted hover:text-foreground"><Bell size={18} /></button>
        <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center">
          <User size={16} className="text-muted" />
        </div>
      </div>
    </header>
  );
}
""",
    "components/workspace/Onboarding.tsx": """import React from "react";
import { Terminal, Database, Shield } from "lucide-react";

export default function Onboarding() {
  return (
    <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto text-center mt-20">
      <h1 className="text-2xl font-semibold mb-2">What would you like to resolve?</h1>
      <p className="text-muted text-sm mb-12">Search the verified enterprise knowledge base.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
        <SuggestionCard icon={<Terminal size={18}/>} title="Reset Cisco VPN" desc="Command to flush the L2TP tunnel." />
        <SuggestionCard icon={<Database size={18}/>} title="Prod DB Timeout" desc="Diagnose replication lag in Postgres." />
        <SuggestionCard icon={<Shield size={18}/>} title="Okta SSO Failure" desc="Fix SAML assertion invalid errors." />
      </div>
    </div>
  );
}

function SuggestionCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <button className="p-4 border border-border rounded-lg bg-surface text-left hover:bg-hover transition-colors shadow-1 flex flex-col gap-2">
      <div className="text-muted">{icon}</div>
      <h3 className="font-medium text-sm text-foreground">{title}</h3>
      <p className="text-xs text-muted">{desc}</p>
    </button>
  );
}
""",
    "components/workspace/PromptInput.tsx": """import React from "react";
import { Paperclip, ArrowUp } from "lucide-react";

export default function PromptInput() {
  return (
    <div className="w-full bg-background border border-border rounded-lg shadow-2 flex flex-col p-2">
      <textarea 
        className="w-full bg-transparent resize-none outline-none p-2 text-base max-h-[200px]" 
        placeholder="Ask OrbitDesk AI..."
        rows={1}
      />
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
        <button className="p-1.5 text-muted hover:text-foreground rounded-md hover:bg-hover">
          <Paperclip size={18} />
        </button>
        <button className="p-1.5 bg-foreground text-background rounded-md hover:opacity-90">
          <ArrowUp size={18} />
        </button>
      </div>
    </div>
  );
}
""",
    "components/insights/InsightsPanel.tsx": """import React from "react";
import { AlignLeft, CheckCircle2, History } from "lucide-react";

export default function InsightsPanel() {
  return (
    <aside className="w-[360px] flex-shrink-0 bg-surface flex flex-col hidden lg:flex p-4 gap-6 overflow-y-auto">
      
      <section>
        <h3 className="text-xs uppercase text-muted font-semibold tracking-wider mb-3">Execution Trace</h3>
        <div className="flex flex-col gap-3">
          <TraceStep label="Intent Classification" status="done" />
          <TraceStep label="Vector Retrieval" status="done" />
          <TraceStep label="Generation" status="pending" />
        </div>
      </section>

      <section>
        <h3 className="text-xs uppercase text-muted font-semibold tracking-wider mb-3">Sources (0)</h3>
        <div className="p-4 border border-border border-dashed rounded-md text-center text-sm text-muted">
          Waiting for query to retrieve FAISS chunks...
        </div>
      </section>

      <section>
        <h3 className="text-xs uppercase text-muted font-semibold tracking-wider mb-3">Similar Cases</h3>
        <div className="p-4 border border-border border-dashed rounded-md text-center text-sm text-muted">
          No similar cases found.
        </div>
      </section>

    </aside>
  );
}

function TraceStep({ label, status }: { label: string, status: "done" | "pending" }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${status === 'done' ? 'border-emerald-500 bg-emerald-500/10' : 'border-border'}`}>
        {status === 'done' && <CheckCircle2 size={10} className="text-emerald-500" />}
      </div>
      <span className={status === 'done' ? 'text-foreground' : 'text-muted'}>{label}</span>
    </div>
  );
}
"""
}

for filepath, content in files.items():
    full_path = os.path.join(base_dir, filepath)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)
print("Scaffold complete.")
