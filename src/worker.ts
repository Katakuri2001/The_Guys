// @ts-expect-error OpenNext generates this JavaScript entrypoint during build.
import openNextWorker from "../.open-next/worker.js";
import { publishDueContent } from "@/lib/admin-features";
import type { D1Database, ExecutionContext, ScheduledController } from "@cloudflare/workers-types";

interface WorkerEnv {
  DB: D1Database;
}

export default {
  fetch(request: Request, env: WorkerEnv, context: ExecutionContext): Promise<Response> {
    return openNextWorker.fetch(request, env, context);
  },
  async scheduled(_controller: ScheduledController, env: WorkerEnv): Promise<void> {
    await publishDueContent(env.DB);
  },
};
