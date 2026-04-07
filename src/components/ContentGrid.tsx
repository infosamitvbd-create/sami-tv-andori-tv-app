import React from 'react';
import { Channel } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface ContentGridProps {
  channels: Channel[];
  focusedId: string;
  onChannelSelect: (channel: Channel) => void;
}

export const ContentGrid: React.FC<ContentGridProps> = ({ channels, focusedId, onChannelSelect }) => {
  return (
    <div className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white">Recommended for You</h3>
        <span className="text-white/40 text-sm font-medium">View All</span>
      </div>
      
      <div className="grid grid-cols-4 gap-6">
        {channels.map((channel) => {
          const isItemFocused = focusedId === `channel-${channel.id}`;
          
          return (
            <motion.div
              key={channel.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "group relative aspect-video rounded-xl overflow-hidden cursor-pointer transition-all duration-300",
                isItemFocused ? "ring-4 ring-white scale-105 shadow-2xl z-10" : "ring-1 ring-white/10 opacity-60 hover:opacity-100"
              )}
              onClick={() => onChannelSelect(channel)}
            >
              <img 
                src={channel.thumbnail} 
                alt={channel.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="absolute bottom-0 left-0 p-4 w-full transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-1 block">
                  {channel.category}
                </span>
                <h4 className="text-white font-bold text-sm truncate">{channel.title}</h4>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
