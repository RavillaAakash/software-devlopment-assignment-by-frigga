import { useState } from 'react';
import { Command, Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';

export function AppLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#efedf5]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#6326ec] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#6b21e8] to-[#ec4899] text-white">
              <Command className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="bg-gradient-to-r from-[#5b1ee6] to-[#d63384] bg-clip-text text-base font-extrabold tracking-tight text-transparent">
              DevTrack
            </span>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-5 sm:px-6 lg:px-7 lg:py-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
