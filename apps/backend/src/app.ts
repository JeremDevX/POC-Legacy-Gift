import cors from "cors";
import express from "express";

import { healthRouter } from "./routes/health.route.js";

export const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", healthRouter);

// TODO(PHASE-03): Add domain state machine wiring.
// TODO(PHASE-05): Plug civil status provider adapter.
// TODO(PHASE-06): Add simulation API endpoints for strategy A and B workflows.
