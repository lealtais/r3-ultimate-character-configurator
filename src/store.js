import PocketBase from "pocketbase";
import { create } from "zustand";
import { MeshStandardMaterial } from "three";

const pocketBaseUrl = import.meta.env.VITE_POCKETBASE_URL;
if (!pocketBaseUrl) {
  throw new Error("VITE_POCKETBASE_URL is required in your .env file");
}

export const pb = new PocketBase(pocketBaseUrl);

export const PHOTO_POSES = {
  Idle: "Idle",
  Chill: "Chill",
  Cool: "Cool",
  Punch: "Punch",
  Ninja: "Ninja",
  King: "King",
  Busy: "Busy",
};

export const UI_MODES = {
  PHOTO: "photo",
  CUSTOMIZE: "customize",
};

export const useConfiguratorStore = create((set, get) => ({
  loading: true,
  mode: UI_MODES.CUSTOMIZE,
  setMode: (mode) => {
    set({ mode });
    if (mode === UI_MODES.CUSTOMIZE) {
      set({ pose: PHOTO_POSES.Idle });
    }
  },
  pose: PHOTO_POSES.Idle,
  setPose: (pose) => set({ pose }),
  categories: [],
  currentCategory: null,
  assets: [],
  lockedGroups: {},
  skin: new MeshStandardMaterial({ color: 0xf5c6a5, roughness: 1 }),
  customization: {},
  download: () => {},
  setDownload: (download) => set({ download }),
  screenshot: () => {},
  setScreenshot: (screenshot) => set({ screenshot }),

  updateColor: (color) => {
    set((state) => ({
      customization: {
        ...state.customization,
        [state.currentCategory.name]: {
          ...state.customization[state.currentCategory.name],
          color,
        },
      },
    }));
    if (get().currentCategory.name === "Head") {
      get().updateSkin(color);
    }
  },

  updateSkin: (color) => {
    get().skin.color.set(color);
  },

  fetchCategories: async () => {
    const categories = await pb.collection("CustomizationGroups").getFullList({
      sort: "+position",
      expand: "color_palette,camera_placement",
    });
    const assets = await pb.collection("CustomizationAssets").getFullList({
      sort: "-created",
    });

    const customization = {};
    categories.forEach((category) => {
      category.assets = assets.filter((asset) => asset.group === category.id);
      customization[category.name] = {
        color: category.expand?.color_palette?.colors?.[0] || "",
      };
      if (category.starting_asset) {
        customization[category.name].asset = category.assets.find(
          (asset) => asset.id === category.starting_asset
        );
      }
    });

    set({
      categories,
      currentCategory: categories[0] || null,
      assets,
      customization,
      loading: false,
    });
    get().applyLockedAssets();
  },

  setCurrentCategory: (category) => set({ currentCategory: category }),

  changeAsset: (category, asset) => {
    set((state) => ({
      customization: {
        ...state.customization,
        [category]: {
          ...state.customization[category],
          asset,
        },
      },
    }));
    get().applyLockedAssets();
  },

  randomize: () => {
    const customization = {};
    get().categories.forEach((category) => {
      let randomAsset =
        category.assets[Math.floor(Math.random() * category.assets.length)];
      if (category.removable && Math.random() < 0.5) {
        randomAsset = null;
      }
      const colors = category.expand?.color_palette?.colors || [];
      const randomColor = colors[Math.floor(Math.random() * colors.length)] || "";
      customization[category.name] = {
        asset: randomAsset,
        color: randomColor,
      };
      if (category.name === "Head" && randomColor) {
        get().updateSkin(randomColor);
      }
    });
    set({ customization });
    get().applyLockedAssets();
  },

  applyLockedAssets: () => {
    const customization = get().customization;
    const categories = get().categories;
    const lockedGroups = {};

    Object.values(customization).forEach((item) => {
      if (item.asset?.locked_groups) {
        item.asset.locked_groups.forEach((groupId) => {
          const categoryName = categories.find(
            (category) => category.id === groupId
          )?.name;
          if (!categoryName) return;
          if (!lockedGroups[categoryName]) {
            lockedGroups[categoryName] = [];
          }
          const lockingAssetCategoryName = categories.find(
            (cat) => cat.id === item.asset.group
          )?.name;
          lockedGroups[categoryName].push({
            name: item.asset.name,
            categoryName: lockingAssetCategoryName,
          });
        });
      }
    });

    set({ lockedGroups });
  },
}));
