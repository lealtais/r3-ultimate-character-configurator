import { create } from "zustand";
import PocketBase from "pocketbase";

export const pocketBaseUrl = import.meta.env.VITE_POCKETBASE_URL;
if(!pocketBaseUrl) {
  throw new Error("VITE_POCKETBASE_URL is not defined in the environment variables.");
}


export const pb = new PocketBase(pocketBaseUrl);


const useStore = create((set) => ({
  categories: [],
  currentCategory: null,
  assets: [],
  fetchCategories: async () => {

    const categories = await pb.collection('CustomizationGroups').getFullList({
    sort: '+position',
});
    const assets = await pb.collection('CustomizationAssetes').getFullList({
    sort: '-created',
});
categories.forEach(category => {
  category.assets 
   = assets.filter(asset => asset.group === category.id);

   });

    set({ categories, currentCategory: categories[0], assets });

  },
  setCurrentCategory: (category) => set({ currentCategory: category }),
}));