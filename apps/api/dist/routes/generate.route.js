import { compileAppSpec } from "@appspec/compiler";
import { z } from "zod";
const generateRequestSchema = z.object({
    prompt: z.string().min(1, "prompt is required")
});
export const generateRoute = async (server) => {
    server.post("/", async (request, reply) => {
        const parsed = generateRequestSchema.safeParse(request.body);
        if (!parsed.success) {
            return reply.status(400).send({
                error: "invalid_request",
                message: "Request body must include a non-empty prompt string.",
                details: parsed.error.issues
            });
        }
        try {
            const result = await compileAppSpec(parsed.data.prompt);
            return reply.send(result);
        }
        catch (error) {
            request.log.error({ error }, "Failed to compile AppSpec");
            return reply.status(500).send({
                error: "compile_failed",
                message: "AppSpec compilation failed safely. No external LLM call was attempted."
            });
        }
    });
};
