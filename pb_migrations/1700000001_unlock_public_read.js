/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const names = [
    "CustomizationPalettes",
    "CameraPlacements",
    "CustomizationGroups",
    "CustomizationAssets",
  ];

  for (const name of names) {
    const col = app.findCollectionByNameOrId(name);
    col.listRule = "";
    col.viewRule = "";

    if (!col.fields.getByName("created")) {
      col.fields.add(
        new AutodateField({
          name: "created",
          onCreate: true,
          onUpdate: false,
        })
      );
    }

    app.save(col);
  }
});
