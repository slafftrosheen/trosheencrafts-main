// Generate only the initial SQL snapshot. Changes after launch belong in Admin.
const fs = require("node:fs");
const path = require("node:path");
const seed = require("../server/db/baltic-relief.json");
const literal = JSON.stringify(seed, null, 2).replaceAll("'", "''");
const sql =
  "-- Initial catalogue. Preserve all subsequent admin edits.\n" +
  "INSERT INTO set_studio(key,value) VALUES ('balticReliefStudio',\n'" +
  literal +
  "'::jsonb)\nON CONFLICT (key) DO NOTHING;\n";
fs.writeFileSync(path.resolve(__dirname, "../migrations/0019_baltic_relief.sql"), sql);
