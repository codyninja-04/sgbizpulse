'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Compact top bar for small screens, mirroring the sidebar nav. On desktop the
// sidebar carries navigation, so this collapses to just the wordmark there.
const TABS = [
  { href: '/dashboard', label: 'Home' },
  { href: '/competitors', label: 'Rivals' },
  { href: '/market', label: 'Market' },
  { href: '/brief', label: 'Brief' },
  { href: '/settings', label: 'You' },
];

export function Header({ workspaceName }: { workspaceName: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-10 border-b border-edge bg-ink/90 backdrop-blur md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="font-mono text-base font-bold tracking-tight">
          SGBizPulse
        </Link>
        <span className="max-w-[45%] truncate text-xs text-slate-500">{workspaceName}</span>
      </div>
      <nav className="flex overflow-x-auto border-t border-edge px-2">
        {TABS.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`whitespace-nowrap px-3 py-2.5 text-sm ${
                active ? 'border-b-2 border-opportunity text-white' : 'text-slate-400'
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
