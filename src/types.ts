export interface Contributor {
  id: string;
  name: string;
  avatar: string;
  amount: number;
  currency: string;
  starsCount?: number;
  date: string;
  note?: string;
}

export interface WishItem {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  currency: string;
  starsEquivalent: number;
  imageUrl: string;
  storeUrl?: string;
  priority: 'urgent' | 'high' | 'normal' | 'low';
  holidayOccasion: 'birthday' | 'new_year' | 'march_8' | 'feb_23' | 'any';
  isCrowdfunded: boolean;
  crowdfundTarget?: number;
  crowdfundRaised?: number;
  contributors?: Contributor[];
  status: 'available' | 'reserved' | 'purchased' | 'received';
  reservedBy?: {
    name: string;
    isAnonymous: boolean;
    secretNote?: string;
    reservedAt: string;
  };
  tags: string[];
  createdAt: number;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  birthDate: string; // YYYY-MM-DD
  telegramHandle: string;
  customHolidayTitle?: string;
  customHolidayDate?: string;
  isUrgentGiftsModeActive: boolean;
  themeColor: string;
  starsBalance: number;
}

export type AppViewMode = 'owner' | 'friend' | 'profile_preview' | 'pitch_deck';
export type DeviceFrame = 'ios' | 'android' | 'fullscreen';
export type CategoryFilter = 'all' | 'urgent' | 'crowdfund' | 'reserved' | 'gadgets' | 'cozy' | 'experience' | 'books' | 'fashion';

export interface PitchSlide {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  iconName: string;
  content: string;
  bulletPoints: { title: string; desc: string; metric?: string }[];
  highlightBox?: { title: string; text: string; actionText?: string };
}
