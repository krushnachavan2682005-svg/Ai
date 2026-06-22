import cors from "@fastify/cors";
import Fastify from "fastify";
import { evaluateRoute } from "./routes/evaluate.route.js";
import { generateRoute } from "./routes/generate.route.js";
const server = Fastify({
    logger: true
});
await server.register(cors, {
    origin: true
});
server.get("/health", async () => ({
    ok: true,
    service: "appspec-compiler-api"
}));
await server.register(generateRoute, { prefix: "/generate" });
await server.register(evaluateRoute, { prefix: "/evaluate" });
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
try {
    await server.listen({ port, host });
}
catch (error) {
    server.log.error(error);
    process.exit(1);
}
