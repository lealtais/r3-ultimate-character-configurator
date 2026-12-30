/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    // 1. CustomizationPalettes
    const palettes = new Collection({
      name: "CustomizationPalettes",
      type: "base",
      listRule: "",
      viewRule: "",
      fields: [
        { name: "name", type: "text" },
        { name: "colors", type: "json" },
      ],
    });
    app.save(palettes);

    // 2. CameraPlacements
    const cameras = new Collection({
      name: "CameraPlacements",
      type: "base",
      listRule: "",
      viewRule: "",
      fields: [
        { name: "name", type: "text" },
        { name: "position", type: "json" },
        { name: "target", type: "json" },
      ],
    });
    app.save(cameras);

    // 3. CustomizationGroups
    const groups = new Collection({
      name: "CustomizationGroups",
      type: "base",
      listRule: "",
      viewRule: "",
      fields: [
        { name: "name", type: "text" },
        { name: "position", type: "number" },
        {
          name: "color_palette",
          type: "relation",
          collectionId: palettes.id,
          maxSelect: 1,
        },
        {
          name: "camera_placement",
          type: "relation",
          collectionId: cameras.id,
          maxSelect: 1,
        },
        { name: "removable", type: "bool" },
      ],
    });
    app.save(groups);

    // 4. CustomizationAssets
    const assets = new Collection({
      name: "CustomizationAssets",
      type: "base",
      listRule: "",
      viewRule: "",
      fields: [
        { name: "name", type: "text" },
        { name: "thumbnail", type: "file", maxSelect: 1, maxSize: 10485760 },
        { name: "url", type: "file", maxSelect: 1, maxSize: 52428800 },
        {
          name: "group",
          type: "relation",
          collectionId: groups.id,
          maxSelect: 1,
        },
        {
          name: "locked_groups",
          type: "relation",
          collectionId: groups.id,
          maxSelect: 99,
        },
      ],
    });
    app.save(assets);

    // 5. Add starting_asset relation to CustomizationGroups
    groups.fields.add(
      new RelationField({
        name: "starting_asset",
        collectionId: assets.id,
        maxSelect: 1,
      })
    );
    app.save(groups);

    // 6. Seed the 13 CustomizationGroups
    const initialGroups = [
      { name: "Head", position: 1, removable: false },
      { name: "Hair", position: 2, removable: true },
      { name: "Face", position: 3, removable: false },
      { name: "Eyes", position: 4, removable: false },
      { name: "Eyebrows", position: 5, removable: true },
      { name: "Nose", position: 6, removable: false },
      { name: "Facial Hair", position: 7, removable: true },
      { name: "Glasses", position: 8, removable: true },
      { name: "Hat", position: 9, removable: true },
      { name: "Top", position: 10, removable: false },
      { name: "Bottom", position: 11, removable: false },
      { name: "Shoes", position: 12, removable: true },
      { name: "Accessories", position: 13, removable: true },
    ];

    for (const item of initialGroups) {
      const record = new Record(groups);
      record.set("name", item.name);
      record.set("position", item.position);
      record.set("removable", item.removable);
      app.save(record);
    }
  },
  (app) => {
    for (const name of [
      "CustomizationAssets",
      "CustomizationGroups",
      "CameraPlacements",
      "CustomizationPalettes",
    ]) {
      try {
        const col = app.findCollectionByNameOrId(name);
        app.delete(col);
      } catch (_) {}
    }
  }
);
