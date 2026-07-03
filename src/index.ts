#!/usr/bin/env node
import { promises as fs } from "node:fs";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { getVaultPath, writeConfig } from "./config.js";
import { checkVaultAccessible, ensureMarkdownExtension, resolveVaultRelativePath, VaultPathError } from "./vault.js";
import {Result} from "./core/result.js";

const server = new McpServer({
  name: "obsidian-mcp",
  version: "1.0.0",
});

const NOT_CONFIGURED_MESSAGE =
  "No Obsidian vault is configured yet. Ask the user for the absolute path to their vault folder, " +
  "then call set_vault_path with it before retrying this call.";

function errorResult(text: string) {
  return { content: [{ type: "text" as const, text }], isError: true as const };
}

function textResult(text: string) {
  return { content: [{ type: "text" as const, text }] };
}

server.registerTool(
  "set_vault_path",
  {
    description:
      "Configure the absolute path to the user's Obsidian vault folder on disk. Call this once the user " +
      "has provided their vault path, or to change it later.",
    inputSchema: {
      path: z.string().describe("Absolute path to the Obsidian vault folder"),
    },
  },
  async ({ path: vaultPath }) => {
    if (!path.isAbsolute(vaultPath)) {
      return errorResult(`"${vaultPath}" is not an absolute path. Provide the full path to the vault folder.`);
    }
    const inaccessible = await checkVaultAccessible(vaultPath);
    if (inaccessible) {
      return errorResult(inaccessible);
    }
    await writeConfig({ vaultPath });
    return textResult(`Vault path saved: ${vaultPath}`);
      // return Result.asText(`Vault path saved: ${vaultPath}`)
  }
);

server.registerTool(
  "get_vault_path",
  {
    description: "Get the currently configured Obsidian vault path, if any, and whether it's currently accessible.",
    inputSchema: {},
  },
  async () => {
    const vaultPath = await getVaultPath();
    if (!vaultPath) {
      return textResult("No vault is configured yet.");
    }
    const inaccessible = await checkVaultAccessible(vaultPath);
    return textResult(inaccessible ? `Configured: ${vaultPath}\nWarning: ${inaccessible}` : `Configured: ${vaultPath} (accessible)`);
  }
);

server.registerTool(
  "create_note",
  {
    description:
      "Create a new markdown note inside the configured Obsidian vault, for later review in Obsidian. " +
      "Fails if the note already exists unless overwrite is true.",
    inputSchema: {
      path: z
        .string()
        .describe('Vault-relative path for the note, e.g. "Tutor/coding-session-2026-07-03.md". ".md" is added if missing.'),
      content: z.string().describe("Full markdown content of the note."),
      overwrite: z.boolean().optional().describe("Overwrite the file if it already exists. Defaults to false."),
    },
  },
  async ({ path: relativePath, content, overwrite }) => {
    const vaultPath = await getVaultPath();
    if (!vaultPath) return errorResult(NOT_CONFIGURED_MESSAGE);

    const inaccessible = await checkVaultAccessible(vaultPath);
    if (inaccessible) return errorResult(inaccessible);

    let resolved: string;
    try {
      resolved = resolveVaultRelativePath(vaultPath, ensureMarkdownExtension(relativePath));
    } catch (err) {
      if (err instanceof VaultPathError) return errorResult(err.message);
      throw err;
    }

    if (!overwrite) {
      const exists = await fs
        .access(resolved)
        .then(() => true)
        .catch(() => false);
      if (exists) {
        return errorResult(
          `Note already exists at "${resolved}". Pass overwrite: true to replace it, or use append_note to add to it.`
        );
      }
    }

    await fs.mkdir(path.dirname(resolved), { recursive: true });
    await fs.writeFile(resolved, content, "utf-8");
    return textResult(`Note created: ${resolved}`);
  }
);

server.registerTool(
  "append_note",
  {
    description: "Append markdown content to a note in the configured Obsidian vault, creating it first if it doesn't exist.",
    inputSchema: {
      path: z
        .string()
        .describe('Vault-relative path for the note, e.g. "Tutor/coding-session-2026-07-03.md". ".md" is added if missing.'),
      content: z.string().describe("Markdown content to append."),
    },
  },
  async ({ path: relativePath, content }) => {
    const vaultPath = await getVaultPath();
    if (!vaultPath) return errorResult(NOT_CONFIGURED_MESSAGE);

    const inaccessible = await checkVaultAccessible(vaultPath);
    if (inaccessible) return errorResult(inaccessible);

    let resolved: string;
    try {
      resolved = resolveVaultRelativePath(vaultPath, ensureMarkdownExtension(relativePath));
    } catch (err) {
      if (err instanceof VaultPathError) return errorResult(err.message);
      throw err;
    }

    await fs.mkdir(path.dirname(resolved), { recursive: true });
    const exists = await fs
      .access(resolved)
      .then(() => true)
      .catch(() => false);
    const chunk = exists ? `\n\n${content}` : content;
    await fs.appendFile(resolved, chunk, "utf-8");
    return textResult(`Note ${exists ? "updated" : "created"}: ${resolved}`);
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
