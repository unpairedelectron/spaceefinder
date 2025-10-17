'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, MapIcon, User } from 'lucide-react';

export function BottomNav() {
  const pathname = usePathname();
  
  const navItems = [
    {
      label: 'Home',
      href: '/spaces',
      icon: Home,
      active: pathname === '/spaces' || pathname === '/',
    },
    {
      label: 'Search',
      href: '/spaces/search',
      icon: Search,
      active: pathname.startsWith('/spaces/search'),
    },
    {
      label: 'Map',
      href: '/spaces/map',
      icon: MapIcon,
      active: pathname === '/spaces/map',
    },
    {
      label: 'Profile',
      href: '/profile/contributions',
      icon: User,
      active: pathname.startsWith('/profile'),
    },
  ];

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 lg:hidden z-50"
      role="navigation"
      aria-label="Mobile navigation"
    >
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                item.active
                  ? 'text-primary-blue'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              aria-label={`Navigate to ${item.label}`}
              aria-current={item.active ? 'page' : undefined}
            >
              <Icon 
                className="w-6 h-6 mb-1" 
                aria-hidden="true"
              />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
