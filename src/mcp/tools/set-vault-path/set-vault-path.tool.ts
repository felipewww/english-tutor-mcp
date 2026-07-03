import path from "node:path";
import { checkVaultAccessible } from "#vault.js";
import { writeConfig } from "#config.js";
import { Result } from "#core/result.js";
import { BaseTool, InferShape } from "#core/base-tool.js";
import { SetVaultPathInputSchema } from "./input.schema.js";

export class SetVaultPathTool extends BaseTool<typeof SetVaultPathInputSchema> {
    readonly name = "set_vault_path";
    readonly description =
        "Configure the absolute path to the user's Obsidian vault folder on disk. Call this once the user " +
        "has provided their vault path, or to change it later.";
    readonly inputSchema = SetVaultPathInputSchema;

    async handler({ path: vaultPath }: InferShape<typeof SetVaultPathInputSchema>): Promise<Result> {
        if (!path.isAbsolute(vaultPath)) {
            return Result.asFailure(`"${vaultPath}" is not an absolute path. Provide the full path to the vault folder.`);
        }
        const inaccessible = await checkVaultAccessible(vaultPath);
        if (inaccessible) {
            return Result.asFailure(inaccessible);
        }
        await writeConfig({ vaultPath });
        return Result.asText(`Vault path saved: ${vaultPath}`);
    }
}
