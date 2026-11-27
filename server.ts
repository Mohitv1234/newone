import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const app = express();
app.use(express.json({ limit: "2mb" }));

interface AssistantQueryBody {
  query?: string;
  actor?: { name: string; role: string };
  context?: {
    approvals?: unknown[];
    riskAlerts?: unknown[];
    reconciliationExceptions?: unknown[];
    disputes?: unknown[];
    scheduledPayments?: unknown[];
  };
}

app.post("/api/assistant/query", async (req, res) => {
  const startTime = Date.now();
  const body = (req.body || {}) as AssistantQueryBody;
  const query = typeof body.query === "string" ? body.query.trim() : "";

  if (!query) {
    res.status(400).json({ error: "Query text is required." });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    res.status(503).json({
      error:
        "GEMINI_API_KEY is not configured. Add a valid Gemini API key in Settings > Secrets to enable live AI Banking Assistant queries.",
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const actorLabel = body.actor
      ? `${body.actor.name} (${body.actor.role})`
      : "Rohan Verma (Bank Manager)";

    const systemInstruction = `You are the FinCore Enterprise Banking Coordinator Agent at Sahyadri Co-op Bank.
You operate strictly under a READ-ONLY guardrail: you analyze live banking operations data and advise authorized bank officers, but you NEVER execute transfers, approve payments, or release funds.
Always reference exact record IDs (e.g., REQ-5510, RSK-9042, UTR-908214, DSP-2041, SCH-3309) and INR amounts (₹) from the provided operational context.
Keep the summary concise, factual, and institutional (2-4 sentences).
Populate highlights with up to 4 most relevant records matching the user's question.
Populate trace with 3 to 4 realistic agent execution steps (starting with Coordinator Agent verifying RBAC scope for ${actorLabel}, followed by the relevant domain agents such as Approval Agent, Risk Agent, Reconciliation Agent, or Dispute Agent, and ending with Synthesized & Logged).`;

    const promptContent = `User query: "${query}"
Authorized operator: ${actorLabel}

Live Operational Context (JSON):
${JSON.stringify(body.context || {}, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: promptContent,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description:
                "Concise operational answer citing specific IDs, amounts, and rules from context.",
            },
            highlights: {
              type: Type.ARRAY,
              description: "Up to 4 structured operational cards relevant to the query.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Record ID like REQ-5510 or RSK-9042" },
                  category: {
                    type: Type.STRING,
                    description: "One of: approval, risk, recon, dispute, scheduled",
                  },
                  title: { type: Type.STRING, description: "Short title with amount and entity" },
                  subtitle: { type: Type.STRING, description: "Risk score, rule, or status detail" },
                  badge: { type: Type.STRING, description: "Short status label like Pending or Critical" },
                  badgeTone: {
                    type: Type.STRING,
                    description: "One of: warning, error, success, teal",
                  },
                },
                required: ["id", "category", "title", "subtitle", "badge", "badgeTone"],
              },
            },
            trace: {
              type: Type.ARRAY,
              description: "Agent orchestration steps executed for this query.",
              items: {
                type: Type.OBJECT,
                properties: {
                  agentName: { type: Type.STRING, description: "e.g., 1. Coordinator Agent" },
                  toolCall: {
                    type: Type.STRING,
                    description: "e.g., Tool: getPendingHighValueRequests(min=₹5L)",
                  },
                },
                required: ["agentName", "toolCall"],
              },
            },
          },
          required: ["summary", "highlights", "trace"],
        },
      },
    });

    const rawText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(rawText);
    const latencyMs = Date.now() - startTime;
    const execId = `EXEC-20261126-${Math.floor(500 + Math.random() * 499)}`;

    res.json({
      execId,
      latencyMs,
      summary: parsed.summary || "No operational records matched your query.",
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
      trace: Array.isArray(parsed.trace) ? parsed.trace : [],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to reach Gemini AI service.";
    console.error("Gemini API error:", err);
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FinCore Enterprise Banking server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
