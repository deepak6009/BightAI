import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Website {
  websiteId: string;
  companyName: string;
  websiteUrl: string;
  industry: string;
  subIndustries: string[];
  competitors: string[];
  createdAt: string;
}

interface WebsiteStore {
  selectedWebsite: Website | null;
  websites: Website[];
  setSelectedWebsite: (website: Website | null) => void;
  setWebsites: (websites: Website[]) => void;
}

export const useWebsiteStore = create<WebsiteStore>()(
  persist(
    (set) => ({
      selectedWebsite: null,
      websites: [],
      setSelectedWebsite: (website) => set({ selectedWebsite: website }),
      setWebsites: (websites) => set({ websites }),
    }),
    {
      name: 'website-storage',
    }
  )
);
