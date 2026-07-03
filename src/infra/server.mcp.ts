import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {SetVaultPathTool} from "#mcp/tools/set-vault-path/set-vault-path.tool.js";
import {GetVaultPathTool} from "#mcp/tools/get-vault-path/get-vault-path.tool.js";
import {CreateNoteTool} from "#mcp/tools/create-note/create-note.tool.js";
import {AppendNoteTool} from "#mcp/tools/append-note/append-note.tool.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

export async function ServerMcp() {
    const server = new McpServer({
        name: "obsidian-mcp",
        version: "1.0.0",
    });

    for (const tool of [new SetVaultPathTool(), new GetVaultPathTool(), new CreateNoteTool(), new AppendNoteTool()]) {
        tool.register(server);
    }

    const transport = new StdioServerTransport();
    await server.connect(transport);
}
