import { runEvaluation } from "@appspec/compiler";
import { z } from "zod";
const evaluateRequestSchema = z.object({
    category: z.enum(["all", "product", "edge_case"]).default("all")
}).default({ category: "all" });
export const evaluateRoute = async (server) => {
    server.post("/", async (request, reply) => {
        const parsed = evaluateRequestSchema.safeParse(request.body ?? {});
        if (!parsed.success) {
            return reply.status(400).send({
                error: "invalid_request",
                message: "category must be one of all, product, or edge_case.",
                details: parsed.error.issues
            });
        }
        try {
            const metrics = await runEvaluation(parsed.data.category);
            return reply.send(metrics);
        }
        catch (error) {
            request.log.error({ error }, "Failed to run evaluation");
            return reply.status(500).send({
                error: "evaluation_failed",
                message: "Evaluation failed safely. No external LLM call was attempted."
            });
        }
    });
};
