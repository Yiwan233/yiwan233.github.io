import { create } from 'zustand';

export const useReadingStore = create<{ section:string }>(() => ({
  section:'about'
}));
