export interface Channel {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  url: string;
  category: string;
}

export type NavItem = 'home' | 'live' | 'vod' | 'settings' | 'contact';

export interface TVState {
  activeNav: NavItem;
  focusedId: string | null;
  currentChannel: Channel | null;
  isSidebarFocused: boolean;
}
