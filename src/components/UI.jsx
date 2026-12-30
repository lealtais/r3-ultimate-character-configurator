import { useEffect } from "react";
import { pb, useConfiguratorStore } from "../store";

const AssetsBox = () => {
  const {
    categories,
    currentCategory,
    fetchCategories,
    setCurrentCategory,
    changeAsset,
    customization,
  } = useConfiguratorStore();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return (
    <div className="rounded-2xl bg-white drop-shadow-md p-6 gap-6 flex flex-col pointer-events-auto">
      <div className="flex items-center gap-6 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setCurrentCategory(category)}
            className={`transition-colors duration-200 font-medium flex-shrink-0 border-b-2 pb-1 ${
              currentCategory.name === category.name
                ? "text-indigo-600 border-indigo-600"
                : "text-gray-500 border-transparent hover:text-gray-700"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        {currentCategory?.assets?.map((asset) => {
          const isSelected =
            customization[currentCategory.name]?.asset?.id === asset.id;
          return (
            <button
              key={asset.id}
              onClick={() => changeAsset(currentCategory.name, asset)}
              className={`w-20 h-20 rounded-md overflow-hidden bg-gray-200 border-2 transition-all duration-300 ${
                isSelected
                  ? "border-indigo-600 opacity-100"
                  : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              {asset.thumbnail ? (
                <img
                  className="object-cover w-full h-full"
                  src={pb.files.getURL(asset, asset.thumbnail)}
                  alt={asset.name}
                />
              ) : (
                <span className="text-xs text-gray-600 p-1">{asset.name}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const DownloadButton = () => {
  const download = useConfiguratorStore((state) => state.download);
  return (
    <button
      onClick={download}
      className="rounded-lg bg-indigo-500 hover:bg-indigo-600 transition-colors duration-300 text-white font-medium px-4 py-3 pointer-events-auto"
    >
      Download
    </button>
  );
};

export const UI = () => {
  return (
    <main className="pointer-events-none fixed z-10 inset-0 p-10">
      <div className="mx-auto h-full max-w-screen-xl w-full flex flex-col justify-between">
        <div className="flex justify-between items-center">
          <img
            className="w-20 pointer-events-auto rounded-lg"
            src="https://static0.srcdn.com/wordpress/wp-content/uploads/2018/10/New-Avatar-Logo.jpg?q=50&fit=crop&w=512&dpr=1.5"
            alt="Avatar Builder Logo"
          />
          <DownloadButton />
        </div>
        <div className="flex flex-col gap-6">
          <AssetsBox />
        </div>
      </div>
    </main>
  );
};
