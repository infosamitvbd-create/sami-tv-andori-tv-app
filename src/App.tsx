import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { VideoPlayer } from './components/VideoPlayer';
import { ContentGrid } from './components/ContentGrid';
import { CHANNELS as INITIAL_CHANNELS, LOGO_URL, CONTACT_DETAILS } from './constants';
import { Channel, NavItem } from './types';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell, Clock, Upload, Mail, Phone, Globe, MapPin, Facebook, Youtube, LogOut, User } from 'lucide-react';
import { auth, db } from './firebase';
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp,
  Timestamp,
  getDocsFromServer,
  doc
} from 'firebase/firestore';

// Connection test
async function testFirestoreConnection() {
  try {
    await getDocsFromServer(query(collection(db, 'channels'), orderBy('createdAt', 'desc')));
    console.log("Firestore connection successful");
  } catch (error: any) {
    if (error.message?.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client is offline.");
    }
  }
}
testFirestoreConnection();

// Error Boundary Component
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: any}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen w-screen bg-black flex items-center justify-center p-12 text-center">
          <div className="max-w-md">
            <h1 className="text-4xl font-bold text-red-600 mb-4">Oops! Something went wrong.</h1>
            <p className="text-white/60 mb-8">The application encountered an error. Please try restarting the app.</p>
            <pre className="text-[10px] text-white/20 bg-white/5 p-4 rounded-xl overflow-auto text-left">
              {this.state.error?.toString()}
            </pre>
            <button 
              onClick={() => window.location.reload()}
              className="mt-8 px-8 py-3 bg-white/10 hover:bg-white/20 rounded-full font-bold transition-all"
            >
              Restart App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  
  const [activeNav, setActiveNav] = useState<NavItem>('home');
  const [focusedId, setFocusedId] = useState<string>('nav-home');
  const [isSidebarFocused, setIsSidebarFocused] = useState(true);
  const [channels, setChannels] = useState<Channel[]>(INITIAL_CHANNELS);
  const [currentChannel, setCurrentChannel] = useState<Channel>(INITIAL_CHANNELS[0]);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [time, setTime] = useState(new Date());

  // Upload state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadUrl, setUploadUrl] = useState('');
  const [uploadThumb, setUploadThumb] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Movies');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Real-time Listener
  useEffect(() => {
    const q = query(collection(db, 'channels'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dbChannels = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Channel[];
      
      // Combine initial static channels with DB channels
      setChannels([...INITIAL_CHANNELS, ...dbChannels]);
    }, (error) => {
      console.error("Firestore error:", error);
    });
    return () => unsubscribe();
  }, []);

  const handleAuth = async () => {
    try {
      if (authMode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setShowAccountModal(false);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleUpload = async () => {
    if (!user) {
      alert("Please login to upload movies.");
      return;
    }
    if (!uploadTitle || !uploadUrl) {
      alert("Please fill in the title and URL.");
      return;
    }

    setIsUploading(true);
    try {
      await addDoc(collection(db, 'channels'), {
        title: uploadTitle,
        url: uploadUrl,
        thumbnail: uploadThumb || 'https://picsum.photos/seed/movie/1280/720',
        category: uploadCategory,
        description: `Uploaded by ${user.email}`,
        createdAt: serverTimestamp(),
        authorUid: user.uid
      });
      setUploadTitle('');
      setUploadUrl('');
      setUploadThumb('');
      alert("Movie uploaded successfully!");
    } catch (error: any) {
      alert("Upload failed: " + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (showSplash || showAccountModal) return;
    if (isFullScreen) {
      if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'Enter') {
        setIsFullScreen(false);
      }
      return;
    }

    const navIds: NavItem[] = ['home', 'live', 'vod', 'contact', 'settings'];
    const currentIndex = navIds.indexOf(activeNav);

    switch (e.key) {
      case 'ArrowRight':
        if (isSidebarFocused) {
          setIsSidebarFocused(false);
          setFocusedId(`channel-${channels[0].id}`);
        } else {
          const currentChannelIndex = channels.findIndex(c => `channel-${c.id}` === focusedId);
          if (currentChannelIndex !== -1 && currentChannelIndex < channels.length - 1) {
            setFocusedId(`channel-${channels[currentChannelIndex + 1].id}`);
          }
        }
        break;
      case 'ArrowLeft':
        if (!isSidebarFocused) {
          const currentChannelIndex = channels.findIndex(c => `channel-${c.id}` === focusedId);
          if (currentChannelIndex === 0 || currentChannelIndex % 4 === 0) {
            setIsSidebarFocused(true);
            setFocusedId(`nav-${activeNav}`);
          } else if (currentChannelIndex !== -1) {
            setFocusedId(`channel-${channels[currentChannelIndex - 1].id}`);
          }
        }
        break;
      case 'ArrowDown':
        if (isSidebarFocused) {
          const nextIndex = (currentIndex + 1) % navIds.length;
          setActiveNav(navIds[nextIndex]);
          setFocusedId(`nav-${navIds[nextIndex]}`);
        } else {
          const currentChannelIndex = channels.findIndex(c => `channel-${c.id}` === focusedId);
          if (currentChannelIndex !== -1 && currentChannelIndex + 4 < channels.length) {
            setFocusedId(`channel-${channels[currentChannelIndex + 4].id}`);
          }
        }
        break;
      case 'ArrowUp':
        if (isSidebarFocused) {
          const prevIndex = (currentIndex - 1 + navIds.length) % navIds.length;
          setActiveNav(navIds[prevIndex]);
          setFocusedId(`nav-${navIds[prevIndex]}`);
        } else {
          const currentChannelIndex = channels.findIndex(c => `channel-${c.id}` === focusedId);
          if (currentChannelIndex !== -1) {
            if (currentChannelIndex < 4) {
              // Focus player or header?
            } else {
              setFocusedId(`channel-${channels[currentChannelIndex - 4].id}`);
            }
          }
        }
        break;
      case 'Enter':
        if (isSidebarFocused) {
          // Nav change handled by ArrowUp/Down for now
        } else {
          const channelId = focusedId.replace('channel-', '');
          const channel = channels.find(c => c.id === channelId);
          if (channel) {
            setCurrentChannel(channel);
            setIsFullScreen(true);
          }
        }
        break;
    }
  }, [showSplash, showAccountModal, isFullScreen, isSidebarFocused, activeNav, focusedId, channels]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[100]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="flex flex-col items-center"
        >
          <img src={LOGO_URL} alt="Sami TV Logo" className="w-64 h-64 object-contain mb-8" />
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-4xl font-bold tracking-tighter text-white"
          >
            Welcome to Sami TV
          </motion.h1>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: 200 }}
            transition={{ delay: 1, duration: 3.5 }}
            className="h-1 bg-red-600 mt-6 rounded-full"
          />
        </motion.div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="fixed inset-0 bg-[#050505] text-white flex overflow-hidden font-sans selection:bg-red-600/30">
      {isFullScreen && (
        <div className="fixed inset-0 z-[90] bg-black">
          <VideoPlayer channel={currentChannel} isFocused={true} isFullScreen={true} />
          <div className="absolute top-8 left-8 flex items-center gap-4 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-xs font-bold uppercase tracking-widest text-white/60">
            <span className="px-1.5 py-0.5 bg-white/10 rounded">ESC</span>
            <span>Exit Fullscreen</span>
          </div>
        </div>
      )}
      {/* Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-900/10 blur-[120px] rounded-full" />
      </div>

      <Sidebar 
        activeNav={activeNav} 
        isFocused={isSidebarFocused} 
        focusedId={focusedId}
      />

      <AnimatePresence>
        {showAccountModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#151515] p-12 rounded-3xl border border-white/10 w-[500px] shadow-2xl"
            >
              <h2 className="text-3xl font-bold mb-2">{authMode === 'signup' ? 'Create Account' : 'Login'}</h2>
              <p className="text-white/40 mb-8">
                {authMode === 'signup' ? 'Join Sami TV to unlock premium features.' : 'Welcome back to Sami TV.'}
              </p>
              
              <div className="space-y-4">
                {authMode === 'signup' && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40">Full Name</label>
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-red-600 outline-none transition-colors" 
                      placeholder="Enter your name" 
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40">Email Address</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-red-600 outline-none transition-colors" 
                    placeholder="Enter your email" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-red-600 outline-none transition-colors" 
                    placeholder="Enter password" 
                  />
                </div>
              </div>

              <div className="mt-10 flex flex-col gap-4">
                <button 
                  onClick={handleAuth}
                  className="w-full py-4 bg-red-600 rounded-xl font-bold hover:bg-red-700 transition-colors"
                >
                  {authMode === 'signup' ? 'Create Account' : 'Login'}
                </button>
                <button 
                  onClick={() => setAuthMode(authMode === 'signup' ? 'login' : 'signup')}
                  className="w-full py-2 text-sm text-white/60 hover:text-white transition-colors"
                >
                  {authMode === 'signup' ? 'Already have an account? Login' : "Don't have an account? Sign up"}
                </button>
                <button 
                  onClick={() => setShowAccountModal(false)}
                  className="px-8 py-4 bg-white/5 rounded-xl font-bold hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="flex-1 h-full overflow-y-auto custom-scrollbar relative">
        {/* Header */}
        <header className="sticky top-0 z-20 px-12 py-8 flex items-center justify-between bg-gradient-to-b from-[#050505] to-transparent">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-white/40">
              <Clock className="w-4 h-4" />
              <span className="text-sm font-medium tracking-widest">
                {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer">
              <Search className="w-5 h-5 text-white/60" />
            </div>
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer">
              <Bell className="w-5 h-5 text-white/60" />
            </div>
            <button 
              onClick={() => {
                if (user) {
                  signOut(auth);
                } else {
                  setShowAccountModal(true);
                }
              }}
              className={cn(
                "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2",
                user ? "bg-green-600/20 text-green-500 border border-green-600/30" : "bg-red-600 text-white hover:bg-red-700"
              )}
            >
              {user ? (
                <>
                  <User className="w-3 h-3" />
                  <span>{user.email?.split('@')[0]}</span>
                  <LogOut className="w-3 h-3 ml-1" />
                </>
              ) : 'Login / Signup'}
            </button>
          </div>
        </header>

        <div className="px-12 pb-20">
          {activeNav === 'home' || activeNav === 'live' || activeNav === 'vod' ? (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentChannel.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <VideoPlayer 
                    channel={currentChannel} 
                    isFocused={!isSidebarFocused && focusedId.startsWith('channel-')} 
                  />
                </motion.div>
              </AnimatePresence>

              <ContentGrid 
                channels={activeNav === 'home' ? channels : channels.filter(c => {
                  if (activeNav === 'live') return c.category === 'Live';
                  if (activeNav === 'vod') return c.category === 'Entertainment' || c.category === 'Movies';
                  return true;
                })} 
                focusedId={focusedId}
                onChannelSelect={(channel) => {
                  setCurrentChannel(channel);
                  setFocusedId(`channel-${channel.id}`);
                  setIsSidebarFocused(false);
                  setIsFullScreen(true);
                }}
              />
            </>
          ) : activeNav === 'contact' ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 p-12 bg-white/5 rounded-3xl border border-white/10 max-w-4xl"
            >
              <h2 className="text-4xl font-bold mb-4">Contact Sami TV</h2>
              <p className="text-white/40 mb-12 text-lg">We are here to help you. Reach out to us through any of the following channels.</p>
              
              <div className="grid grid-cols-2 gap-8">
                <div className="flex items-center gap-6 p-6 bg-white/5 rounded-2xl border border-white/5">
                  <div className="w-14 h-14 rounded-xl bg-red-600/20 flex items-center justify-center border border-red-600/30">
                    <Phone className="text-red-500 w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-1">Call Us</p>
                    <p className="text-xl font-bold">{CONTACT_DETAILS.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 p-6 bg-white/5 rounded-2xl border border-white/5">
                  <div className="w-14 h-14 rounded-xl bg-blue-600/20 flex items-center justify-center border border-blue-600/30">
                    <Mail className="text-blue-500 w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-1">Email Us</p>
                    <p className="text-xl font-bold">{CONTACT_DETAILS.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 p-6 bg-white/5 rounded-2xl border border-white/5">
                  <div className="w-14 h-14 rounded-xl bg-green-600/20 flex items-center justify-center border border-green-600/30">
                    <Globe className="text-green-500 w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-1">Visit Website</p>
                    <p className="text-xl font-bold">{CONTACT_DETAILS.website}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 p-6 bg-white/5 rounded-2xl border border-white/5">
                  <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center border border-purple-600/30">
                    <MapPin className="text-purple-500 w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-1">Office Address</p>
                    <p className="text-xl font-bold">{CONTACT_DETAILS.address}</p>
                  </div>
                </div>
              </div>

              <div className="mt-12 flex gap-6">
                <div className="flex items-center gap-3 px-6 py-3 bg-white/5 rounded-full border border-white/10">
                  <Facebook className="w-5 h-5 text-blue-500" />
                  <span className="font-bold">Facebook</span>
                </div>
                <div className="flex items-center gap-3 px-6 py-3 bg-white/5 rounded-full border border-white/10">
                  <Youtube className="w-5 h-5 text-red-600" />
                  <span className="font-bold">YouTube</span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 space-y-12"
            >
              <div className="grid grid-cols-2 gap-12">
                {/* Movie Upload Section */}
                <div className="p-8 bg-white/5 rounded-3xl border border-white/10">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-red-600/20 flex items-center justify-center border border-red-600/30">
                      <Upload className="text-red-500 w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold">Upload Movie</h2>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/40">Movie Title</label>
                      <input 
                        type="text" 
                        value={uploadTitle}
                        onChange={(e) => setUploadTitle(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-red-600 outline-none transition-colors" 
                        placeholder="Enter movie title" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/40">Movie URL (m3u8/mp4)</label>
                      <input 
                        type="text" 
                        value={uploadUrl}
                        onChange={(e) => setUploadUrl(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-red-600 outline-none transition-colors" 
                        placeholder="Enter streaming URL" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/40">Thumbnail URL</label>
                      <input 
                        type="text" 
                        value={uploadThumb}
                        onChange={(e) => setUploadThumb(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-red-600 outline-none transition-colors" 
                        placeholder="Enter image URL" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/40">Category</label>
                      <select 
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:border-red-600 outline-none transition-colors text-white"
                      >
                        <option value="Movies">Movies</option>
                        <option value="Talk Show">Talk Show</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="News">News</option>
                      </select>
                    </div>
                    <button 
                      onClick={handleUpload}
                      disabled={isUploading}
                      className="w-full py-4 bg-red-600 rounded-xl font-bold hover:bg-red-700 transition-colors mt-4 disabled:opacity-50"
                    >
                      {isUploading ? 'Uploading...' : 'Upload to Server'}
                    </button>
                  </div>
                </div>

                {/* Contact Us Section */}
                <div className="p-8 bg-white/5 rounded-3xl border border-white/10">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/20 flex items-center justify-center border border-blue-600/30">
                      <Mail className="text-blue-500 w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold">Contact Us</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5">
                      <Phone className="text-white/40 w-5 h-5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-white/40">Phone</p>
                        <p className="font-medium">{CONTACT_DETAILS.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5">
                      <Mail className="text-white/40 w-5 h-5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-white/40">Email</p>
                        <p className="font-medium">{CONTACT_DETAILS.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5">
                      <Globe className="text-white/40 w-5 h-5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-white/40">Website</p>
                        <p className="font-medium">{CONTACT_DETAILS.website}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5">
                      <MapPin className="text-white/40 w-5 h-5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-white/40">Address</p>
                        <p className="font-medium">{CONTACT_DETAILS.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* General Settings Section */}
              <div className="p-8 bg-white/5 rounded-3xl border border-white/10">
                <h2 className="text-2xl font-bold mb-8">General Settings</h2>
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                    <div>
                      <p className="font-bold">Video Quality</p>
                      <p className="text-white/40 text-sm">Auto (Recommended)</p>
                    </div>
                    <div className="px-4 py-2 bg-red-600 rounded-lg text-sm font-bold">Change</div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                    <div>
                      <p className="font-bold">Language</p>
                      <p className="text-white/40 text-sm">Bengali</p>
                    </div>
                    <div className="px-4 py-2 bg-white/10 rounded-lg text-sm font-bold">Change</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Remote Control Hint */}
      <div className="fixed bottom-6 right-6 flex items-center gap-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white/40">
        <div className="flex gap-1">
          <span className="px-1.5 py-0.5 bg-white/10 rounded">↑</span>
          <span className="px-1.5 py-0.5 bg-white/10 rounded">↓</span>
          <span className="px-1.5 py-0.5 bg-white/10 rounded">←</span>
          <span className="px-1.5 py-0.5 bg-white/10 rounded">→</span>
        </div>
        <span>Navigate</span>
        <div className="w-px h-3 bg-white/10 mx-1" />
        <span className="px-1.5 py-0.5 bg-white/10 rounded">Enter</span>
        <span>Select</span>
      </div>
    </div>
    </ErrorBoundary>
  );
}
