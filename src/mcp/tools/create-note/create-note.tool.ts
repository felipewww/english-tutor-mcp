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
import { CreateNoteInputSchema } from "./input.schema.js";

export class CreateNoteTool extends BaseTool<typeof CreateNoteInputSchema> {
    readonly name = "create_note";
    readonly description =
        "Create a new markdown note inside the configured Obsidian vault, for later review in Obsidian. " +
        "Fails if the note already exists unless overwrite is true.";
    readonly inputSchema = CreateNoteInputSchema;

    async handler({ path: relativePath, content, overwrite }: InferShape<typeof CreateNoteInputSchema>): Promise<Result> {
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

        if (!overwrite) {
            const exists = await fs
                .access(resolved)
                .then(() => true)
                .catch(() => false);
            if (exists) {
                return Result.asFailure(
                    `Note already exists at "${resolved}". Pass overwrite: true to replace it, or use append_note to add to it.`
                );
            }
        }

        await fs.mkdir(path.dirname(resolved), { recursive: true });
        await fs.writeFile(resolved, content, "utf-8");
        return Result.asText(`Note created: ${resolved}`);
    }
}
