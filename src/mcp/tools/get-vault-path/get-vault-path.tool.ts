import { getVaultPath } from "../../../config.js";
import { checkVaultAccessible } from "../../../vault.js";
import { Result } from "../../../core/result.js";
import { BaseTool } from "../../../core/base-tool.js";
import { GetVaultPathInputSchema } from "./input.schema.js";

export class GetVaultPathTool extends BaseTool<typeof GetVaultPathInputSchema> {
    readonly name = "get_vault_path";
    readonly description = "Get the currently configured Obsidian vault path, if any, and whether it's currently accessible.";
    readonly inputSchema = GetVaultPathInputSchema;

    async handler(): Promise<Result> {
        const vaultPath = await getVaultPath();
        if (!vaultPath) {
            return Result.asText("No vault is configured yet.");
        }
        const inaccessible = await checkVaultAccessible(vaultPath);
        return Result.asText(
            inaccessible ? `Configured: ${vaultPath}\nWarning: ${inaccessible}` : `Configured: ${vaultPath} (accessible)`
        );
    }
}
