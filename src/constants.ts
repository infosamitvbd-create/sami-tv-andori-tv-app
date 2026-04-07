import { Channel } from './types';

export const LOGO_URL = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh5tocd74RRQ_v0avPSmE-fARLP0WgOSysqwoLdeu27QLtQPEe3t5ed21uhIb6cIagwXPt5crTOaO0nzohcs8CDjj9Sci1PfM2dozMq7tmYeD1F2LdHpj0DCBUOWyD4kv-Id2DhMSzrMqix8EdgE6KaeQIIYB5-1HACNFmFwt1qd-8wG0t0HKcNZ6OWW6U2/s2170/mmmm.png';

export const CHANNELS: Channel[] = [
  {
    id: 'sami-tv-live',
    title: 'Sami TV Live',
    description: 'Sami TV Satellite Channel - Live Broadcast from Bangladesh. Stay connected with the latest news and entertainment.',
    thumbnail: 'https://picsum.photos/seed/samitv1/1280/720',
    url: 'https://padmaonline.duckdns.org:8088/SamiTV/index.m3u8',
    category: 'Live',
  },
  {
    id: 'news-1',
    title: 'Daily News Update',
    description: 'Latest news and updates from around the world.',
    thumbnail: 'https://picsum.photos/seed/news/1280/720',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'News',
  },
  {
    id: 'drama-1',
    title: 'Popular Drama',
    description: 'Watch the most popular dramas on Sami TV.',
    thumbnail: 'https://picsum.photos/seed/drama/1280/720',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'Entertainment',
  },
  {
    id: 'movie-1',
    title: 'Blockbuster Movie',
    description: 'Experience the best of cinema on Sami TV Movies.',
    thumbnail: 'https://picsum.photos/seed/movie1/1280/720',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'Entertainment',
  },
  {
    id: 'movie-2',
    title: 'Action Thriller',
    description: 'High-octane action movies for your entertainment.',
    thumbnail: 'https://picsum.photos/seed/action/1280/720',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'Entertainment',
  },
  {
    id: 'talkshow-1',
    title: 'Evening Talk Show',
    description: 'Engaging discussions with prominent personalities.',
    thumbnail: 'https://picsum.photos/seed/talk/1280/720',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'Talk Show',
  },
];

export const CATEGORIES = ['All', 'Live', 'News', 'Entertainment', 'Talk Show', 'Movies'];

export const CONTACT_DETAILS = {
  email: 'info.samitv.bd@gmail.com',
  phone: '+880 1234 567890',
  website: 'www.samitv.com.bd',
  address: 'Dhaka, Bangladesh',
  facebook: 'facebook.com/samitv',
  youtube: 'youtube.com/samitv'
};
