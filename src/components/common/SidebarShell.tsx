import React from 'react';
import { LogOut, Network } from 'lucide-react';
import { Avatar } from './Avatar';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badgeCount?: number;
}

interface SidebarShellProps {
  navItems: SidebarNavItem[];
  activeId: string;
  onSelectNav: (id: string) => void;
  navAriaLabel: string;
  pageTitle: string;
  headerActions?: React.ReactNode;
  userTitle: string;
  userSubtitle: string;
  userAvatar?: string;
  onSignOut: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const SidebarShell: React.FC<SidebarShellProps> = ({
  navItems,
  activeId,
  onSelectNav,
  navAriaLabel,
  pageTitle,
  headerActions,
  userTitle,
  userSubtitle,
  userAvatar,
  onSignOut,
  maxWidthClass = 'max-w-7xl',
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Persistent Left Sidebar Shell (240px) */}
      <aside className="w-full lg:w-60 shrink-0 bg-light-surface-container-low border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col justify-between">
        <div>
          <div className="h-16 px-4 flex items-center justify-between gap-2 border-b border-light-outline-variant">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-sm bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
                <Network className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-headline text-title-lg text-light-on-surface truncate">
                InfluenceBridge
              </span>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="lg:hidden p-1.5 rounded-sm border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label={navAriaLabel} className="p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 text-left transition-colors duration-100 ${
                    isActive
                      ? 'bg-light-surface-container-lowest border border-light-outline-variant text-light-primary'
                      : 'border border-transparent text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[20px] px-1.5 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary font-mono text-label-sm tabular-nums">
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex p-4 border-t border-light-outline-variant items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {userAvatar !== undefined && <Avatar src={userAvatar} name={userTitle} size="md" />}
            <div className="min-w-0">
              <p className="font-label text-label-lg text-light-on-surface truncate">{userTitle}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {userSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="p-1.5 rounded-sm border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface shrink-0 transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 lg:px-6 bg-light-surface-container-lowest border-b border-light-outline-variant flex items-center justify-between gap-3">
          <h1 className="font-headline text-headline-md text-light-on-surface truncate">
            {pageTitle}
          </h1>
          {headerActions && <div className="flex items-center gap-2 shrink-0">{headerActions}</div>}
        </header>

        <main
          className={`flex-1 p-4 lg:p-6 ${maxWidthClass} w-full mx-auto flex flex-col gap-6`}
        >
          {children}
        </main>
      </div>
    </div>
  );
};
