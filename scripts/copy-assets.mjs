import { copyFile, chmod } from "node:fs/promises";
await copyFile("src/style.css", "dist/style.css");
await chmod("dist/cli.js", 0o755);
