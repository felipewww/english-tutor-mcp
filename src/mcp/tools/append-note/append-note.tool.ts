import { promises as fs } from "node:fs";
import path from "node:path";
import { getVaultPath } from "../../../config.js";
import {
    checkVaultAccessible,
    ensureMarkdownExtension,
    resolveVaultRelativePath,
    VaultPathError,
    NOT_CONFIGURED_MESSAGE,
} from "../../../vault.js";
import { Result } from "../../../core/result.js";
import { BaseTool, InferShape } from "../../../core/base-tool.js";
import { AppendNoteInputSchema } from "./input.schema.js";

export class AppendNoteTool extends BaseTool<typeof AppendNoteInputSchema> {
    readonly name = "append_note";
    readonly description = "Append markdown content to a note in the configured Obsidian vault, creating it first if it doesn't exist.";
    readonly inputSchema = AppendNoteInputSchema;

    async handler({ path: relativePath, content }: InferShape<typeof AppendNoteInputSchema>): Promise<Result> {
        const vaultPath = await getVaultPath();
        if (!vaultPath) return Result.asFailure(NOT_CONFIGURED_MESSAGE);

        const inaccessible = await checkVaultAccessible(vaultPath);
        if (inaccessible) return Result.asFailure(inaccessible);

        let resolved: string;
        try {
            resolved = resolveVaultRelativePath(vaultPath, ensureMarkdownExtension(relativePath));
        } catch (err) {
            if (err instanceof VaultPathError) return Result.asFailure(err.message);
            throw err;
        }

        await fs.mkdir(path.dirname(resolved), { recursive: true });
        const exists = await fs
            .access(resolved)
            .then(() => true)
            .catch(() => false);
        const chunk = exists ? `\n\n${content}` : content;
        await fs.appendFile(resolved, chunk, "utf-8");
        return Result.asText(`Note ${exists ? "updated" : "created"}: ${resolved}`);
    }
}
