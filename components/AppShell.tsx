'use client';
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/lib/nav';

interface AppShellProps {
  items: NavItem[];
  name: string;
  role: string;
  avatar?: string | null;
  position?: string | null;
  children: React.ReactNode;
}

export function AppShell({ items, name, role, avatar, position, children }: AppShellProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="min-h-screen">
      <Sidebar
        items={items}
        name={name}
        role={role}
        avatar={avatar}
        position={position}
        expanded={expanded}
        onExpandedChange={setExpanded}
      />
      <div
        className={cn(
          'min-w-0 transition-[padding] duration-300 ease-in-out',
          expanded ? 'lg:pl-[248px]' : 'lg:pl-[72px]'
        )}
      >
        {children}
      </div>
    </div>
  );
}
