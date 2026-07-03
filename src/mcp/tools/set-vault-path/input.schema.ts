import {z} from "zod";

export const SetVaultPathInputSchema = {
    path: z.string().describe("Absolute path to the Obsidian vault folder"),
}
