'use client';

import { LogOut, Menu, Search } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PAGE_HEADING_ID } from '@/components/admin/page-header';
import { LogoAp } from '@/components/brand/logo-ap';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Button } from '@/components/ui/button';
import { callAction } from '@/lib/call-action';
import { cn } from '@/lib/utils';
import { signOut } from '../_actions/auth';
import { clearDraftBackups } from './draft-backup';
import { adminNavigation, isCurrentPath } from './navigation';

function useHeadingFocus(pathname: string) {
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const main = document.getElementById('konten-utama');
    if (main?.contains(document.activeElement) && document.activeElement !== main) return;
    const focusHeading = () => {
      const heading = document.getElementById(PAGE_HEADING_ID);
      heading?.focus();
      return heading !== null;
    };
    if (focusHeading()) return;
    const observer = new MutationObserver(() => {
      if (focusHeading()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = setTimeout(() => {
      observer.disconnect();
    }, 10_000);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [pathname]);
}

export function AdminShell({
  ownerName,
  children,
}: Readonly<{ ownerName: string; children: ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const open = menuPath === pathname;
  useHeadingFocus(pathname);

  async function leave() {
    setLeaving(true);
    clearDraftBackups();
    await callAction(() => signOut({}));
    router.replace('/admin/masuk');
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[auto_minmax(0,1fr)]">
      <div className="border-line-soft bg-surface lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:overflow-y-auto lg:border-e-2">
        <div className="flex items-center justify-between gap-3 border-b-2 border-line-soft p-3">
          <Link
            href="/admin"
            aria-label="Andika Putra Dev, ke dasbor"
            className="inline-flex min-h-11 items-center text-ink"
          >
            <LogoAp className="h-8 w-auto" aria-hidden="true" />
          </Link>
          <Button
            type="button"
            variant="outline"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls="menu-admin"
            onClick={() => {
              setMenuPath(open ? null : pathname);
            }}
          >
            <Menu aria-hidden="true" />
            Menu
          </Button>
        </div>
        <div id="menu-admin" className={cn('p-3 lg:block', !open && 'hidden')}>
          <form action="/admin/cari" role="search" className="mb-3 flex gap-2">
            <label htmlFor="cari-global" className="sr-only">
              Cari di semua konten
            </label>
            <input
              id="cari-global"
              name="q"
              type="search"
              required
              minLength={2}
              placeholder="Cari konten"
              className="h-11 w-full min-w-0 rounded-md border-2 border-line bg-surface px-3 placeholder:text-ink-muted"
            />
            <Button type="submit" size="icon" variant="outline" aria-label="Cari">
              <Search aria-hidden="true" />
            </Button>
          </form>
          <nav aria-label="Menu admin">
            <ul className="grid gap-0.5">
              {adminNavigation.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} current={isCurrentPath(pathname, item)} />
                  {item.children === undefined ? null : (
                    <ul className="ms-4 grid gap-0.5">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <NavLink item={child} current={pathname.startsWith(child.href)} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-4 grid gap-3 border-t-2 border-line-soft pt-4">
            <p className="text-sm text-ink-muted">Masuk sebagai {ownerName}</p>
            <ThemeToggle className="justify-self-start" />
            <Button
              type="button"
              variant="ghost"
              className="justify-start"
              disabled={leaving}
              onClick={() => {
                void leave();
              }}
            >
              <LogOut aria-hidden="true" />
              {leaving ? 'Keluar' : 'Keluar dari akun'}
            </Button>
          </div>
        </div>
      </div>
      <main id="konten-utama" tabIndex={-1} className="min-w-0 p-4 outline-none md:p-6 lg:p-8">
        <div className="mx-auto grid max-w-6xl gap-6">{children}</div>
      </main>
    </div>
  );
}

function NavLink({
  item,
  current,
}: Readonly<{ item: { label: string; href: string }; current: boolean }>) {
  return (
    <Link
      href={item.href as Route}
      prefetch={false}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'flex min-h-10 items-center rounded-md px-3 font-semibold no-underline',
        current ? 'bg-ink text-page' : 'text-ink hover:bg-slot',
      )}
    >
      {item.label}
    </Link>
  );
}
