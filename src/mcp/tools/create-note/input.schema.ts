import { z } from "zod";

export const CreateNoteInputSchema = {
    path: z
        .string()
        .describe('Vault-relative path for the note, e.g. "Tutor/coding-session-2026-07-03.md". ".md" is added if missing.'),
    content: z.string().describe("Full markdown content of the note."),
    overwrite: z.boolean().optional().describe("Overwrite the file if it already exists. Defaults to false."),
};
