'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Globe2, FileText, Settings } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface SidebarProps {
  workspaceName: string;
  unreadCount: number;
}

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/competitors', label: 'Competitors', icon: Users },
  { href: '/market', label: 'Market', icon: Globe2 },
  { href: '/brief', label: 'Weekly brief', icon: FileText },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ workspaceName, unreadCount }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-edge bg-surface px-3 py-5 md:flex">
      <Link href="/dashboard" className="px-2 font-mono text-lg font-bold tracking-tight">
        SGBizPulse
      </Link>
      <p className="mt-1 truncate px-2 text-xs text-slate-500">{workspaceName}</p>

      <nav className="mt-7 flex flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                active ? 'bg-ink text-white' : 'text-slate-400 hover:bg-ink/60 hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={17} />
                {label}
              </span>
              {href === '/dashboard' && unreadCount > 0 && (
                <span className="rounded-full bg-signal-high px-1.5 py-0.5 text-[10px] font-semibold text-white tabular">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
