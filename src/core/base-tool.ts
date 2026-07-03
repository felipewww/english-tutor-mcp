import { z } from "zod";
import type { McpServer, ToolCallback } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Result } from "./result.js";

export type InferShape<Shape extends z.ZodRawShape> = {
    [K in keyof Shape]: z.infer<Shape[K]>;
};

export abstract class BaseTool<Shape extends z.ZodRawShape = z.ZodRawShape> {
    abstract readonly name: string;
    abstract readonly description: string;
    abstract readonly inputSchema: Shape;
    abstract handler(args: InferShape<Shape>): Promise<Result> | Result;

    register(server: McpServer): void {
        server.registerTool(
            this.name,
            { description: this.description, inputSchema: this.inputSchema },
            // Cast bridges our `InferShape<Shape>` to the SDK's internal `ShapeOutput<Shape>` — both
            // resolve to the identical `{[K in keyof Shape]: z.infer<Shape[K]>}` mapping for every
            // concrete schema; the checker just can't prove that for an unresolved generic `Shape`.
            ((args: InferShape<Shape>) => this.handler(args)) as unknown as ToolCallback<Shape>
        );
    }
}
