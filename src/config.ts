import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";

const CONFIG_DIR = path.join(
  process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"),
  "obsidian-mcp"
);
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

export interface Config {
  vaultPath?: string;
}

export async function readConfig(): Promise<Config> {
  try {
    const raw = await fs.readFile(CONFIG_FILE, "utf-8");
    return JSON.parse(raw) as Config;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw err;
  }
}

export async function writeConfig(config: Config): Promise<void> {
  await fs.mkdir(CONFIG_DIR, { recursive: true });
  await fs.writeFile(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
}

export async function getVaultPath(): Promise<string | undefined> {
  const config = await readConfig();
  return config.vaultPath;
}
