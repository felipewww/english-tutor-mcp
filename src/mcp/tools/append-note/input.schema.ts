import { z } from "zod";

export const AppendNoteInputSchema = {
    path: z
        .string()
        .describe('Vault-relative path for the note, e.g. "Tutor/coding-session-2026-07-03.md". ".md" is added if missing.'),
    content: z.string().describe("Markdown content to append."),
};
