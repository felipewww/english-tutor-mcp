import { promises as fs } from "node:fs";
import path from "node:path";

export class VaultPathError extends Error {}

export const NOT_CONFIGURED_MESSAGE =
  "No Obsidian vault is configured yet. Ask the user for the absolute path to their vault folder, " +
  "then call set_vault_path with it before retrying this call.";

/** Resolves a vault-relative path and rejects anything that escapes the vault folder. */
export function resolveVaultRelativePath(vaultPath: string, relativePath: string): string {
  const normalized = relativePath.replace(/^[/\\]+/, "");
  const vaultResolved = path.resolve(vaultPath);
  const resolved = path.resolve(vaultResolved, normalized);
  if (resolved !== vaultResolved && !resolved.startsWith(vaultResolved + path.sep)) {
    throw new VaultPathError(
      `Path "${relativePath}" resolves outside the vault folder ("${vaultResolved}").`
    );
  }
  return resolved;
}

export function ensureMarkdownExtension(relativePath: string): string {
  return path.extname(relativePath) ? relativePath : `${relativePath}.md`;
}

/** Confirms the vault folder is currently reachable (catches an unmounted gvfs/rclone mount). */
export async function checkVaultAccessible(vaultPath: string): Promise<string | undefined> {
  try {
    const stat = await fs.stat(vaultPath);
    if (!stat.isDirectory()) {
      return `Configured vault path "${vaultPath}" exists but is not a directory.`;
    }
    return undefined;
  } catch {
    return `Configured vault path "${vaultPath}" is not currently accessible. If it lives on a Google Drive mount (e.g. gvfs), make sure the mount is active, then try again.`;
  }
}
