import React, { useState, useEffect } from 'react';
import ReactPlayer from 'react-player';
import { Channel } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Maximize, Volume2, VolumeX, Settings, Info, Loader2, Radio } from 'lucide-react';
import { cn } from '../lib/utils';
import { LOGO_URL } from '../constants';

interface VideoPlayerProps {
  channel: Channel | null;
  isFocused: boolean;
  isFullScreen?: boolean;
}

const Player = ReactPlayer as any;

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ channel, isFocused, isFullScreen = false }) => {
  const [isBuffering, setIsBuffering] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);

  useEffect(() => {
    if (isFullScreen) {
      const timer = setTimeout(() => setShowOverlay(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isFullScreen, showOverlay]);

  if (!channel) return null;

  return (
    <div 
      className={cn(
        "relative w-full bg-black overflow-hidden transition-all duration-700 ease-in-out group",
        isFullScreen ? "h-screen rounded-none" : "aspect-video rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
      )}
      onMouseMove={() => setShowOverlay(true)}
    >
      {/* Video Layer */}
      <Player
        url={channel.url}
        width="100%"
        height="100%"
        playing={true}
        muted={isMuted}
        onBuffer={() => setIsBuffering(true)}
        onBufferEnd={() => setIsBuffering(false)}
        onReady={() => setIsBuffering(false)}
        config={{
          file: {
            attributes: {
              style: { width: '100%', height: '100%', objectFit: 'cover' }
            }
          }
        }}
        className="absolute top-0 left-0"
      />

      {/* Loading Spinner */}
      <AnimatePresence>
        {isBuffering && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10"
          >
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
              <span className="text-white/60 text-xs font-bold uppercase tracking-widest animate-pulse">Connecting to Stream...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Professional Overlay */}
      <AnimatePresence>
        {(showOverlay || !isFullScreen) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 pointer-events-none"
          >
            {/* Top Bar */}
            <div className="absolute top-0 left-0 w-full p-8 bg-gradient-to-b from-black/80 to-transparent flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 p-2">
                  <img src={LOGO_URL} alt="Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg leading-tight">{channel.title}</h3>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                      <span className="text-red-500 text-[10px] font-black uppercase tracking-tighter">Live Now</span>
                    </div>
                    <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest">• {channel.category}</span>
                  </div>
                </div>
              </div>

              {isFullScreen && (
                <div className="flex items-center gap-4 pointer-events-auto">
                  <div className="px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-2">
                    <Radio className="w-3 h-3 text-red-600" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">1080p HD</span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Bar */}
            <div className="absolute bottom-0 left-0 w-full p-8 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
              <div className="flex items-end justify-between">
                <div className="max-w-2xl">
                  {!isFullScreen && (
                    <motion.p 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-white/60 text-sm leading-relaxed line-clamp-2 mb-4"
                    >
                      {channel.description}
                    </motion.p>
                  )}
                  
                  <div className="flex items-center gap-6 pointer-events-auto">
                    <button 
                      onClick={() => setIsMuted(!isMuted)}
                      className="group/btn flex items-center gap-3 text-white/80 hover:text-white transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover/btn:bg-white/10 transition-all">
                        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover/btn:opacity-100 transition-opacity">
                        {isMuted ? 'Unmute' : 'Mute'}
                      </span>
                    </button>

                    <div className="w-px h-6 bg-white/10" />

                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                        <Settings className="w-5 h-5 text-white/40" />
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                        <Info className="w-5 h-5 text-white/40" />
                      </div>
                    </div>
                  </div>
                </div>

                {!isFullScreen && (
                  <div className="pointer-events-auto">
                    <button className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-2xl flex items-center gap-3 transition-all shadow-lg shadow-red-600/20 group/play">
                      <Play className="w-5 h-5 fill-white group-hover/play:scale-110 transition-transform" />
                      <span className="font-bold text-sm uppercase tracking-widest">Watch Fullscreen</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus Ring for TV Navigation */}
      {isFocused && !isFullScreen && (
        <div className="absolute inset-0 ring-4 ring-red-600 ring-inset pointer-events-none z-30 animate-pulse" />
      )}
    </div>
  );
};
