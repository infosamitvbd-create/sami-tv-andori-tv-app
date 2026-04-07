import React from 'react';
import { Home, Tv, Film, Settings, Radio, MessageSquare } from 'lucide-react';
import { NavItem } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

import { LOGO_URL } from '../constants';

interface SidebarProps {
  activeNav: NavItem;
  isFocused: boolean;
  focusedId: string;
}

const NAV_ITEMS: { id: NavItem; icon: any; label: string }[] = [
  { id: 'home', icon: Home, label: 'Home' },
  { id: 'live', icon: Radio, label: 'Live TV' },
  { id: 'vod', icon: Film, label: 'Movies' },
  { id: 'contact', icon: MessageSquare, label: 'Contact' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeNav, isFocused, focusedId }) => {
  return (
    <div className={cn(
      "h-full flex flex-col bg-black/40 backdrop-blur-xl border-r border-white/5 transition-all duration-500 ease-out",
      isFocused ? "w-64" : "w-20"
    )}>
      <div className="p-6 flex items-center gap-4">
        <div className="w-10 h-10 flex items-center justify-center overflow-hidden rounded-lg">
          <img 
            src={LOGO_URL} 
            alt="Sami TV Logo" 
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
        {isFocused && (
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-white font-bold text-xl tracking-tight"
          >
            Sami TV
          </motion.span>
        )}
      </div>

      <nav className="flex-1 px-4 py-8 flex flex-col gap-2">
        {NAV_ITEMS.map((item) => {
          const isItemFocused = focusedId === `nav-${item.id}`;
          const isActive = activeNav === item.id;

          return (
            <div
              key={item.id}
              className={cn(
                "relative flex items-center gap-4 p-3 rounded-xl transition-all duration-300 cursor-pointer",
                isItemFocused ? "bg-white text-black scale-105 shadow-xl" : "text-white/40 hover:text-white/60",
                isActive && !isItemFocused && "text-white bg-white/10"
              )}
            >
              <item.icon className="w-6 h-6 flex-shrink-0" />
              {isFocused && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="font-medium"
                >
                  {item.label}
                </motion.span>
              )}
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 w-1 h-6 bg-red-600 rounded-full"
                />
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-6">
        <div className={cn(
          "p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3",
          !isFocused && "justify-center"
        )}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 to-orange-400" />
          {isFocused && (
            <div className="flex flex-col">
              <span className="text-white text-xs font-bold">Sami TV</span>
              <span className="text-white/40 text-[10px]">Premium Account</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
