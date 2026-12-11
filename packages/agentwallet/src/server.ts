/**
 * @agentwallet/core — HTTP API Server
 * Express-based REST API for vault operations
 */

import { createHash, timingSafeEqual } from "node:crypto";
import express, { type Request, type Response, type NextFunction } from "express";
import type { Vault } from "./vault.js";
import type { ServerConfig, ChainType } from "./types.js";
import { generateSolanaKeypair, generateEVMKeypair, importSolanaKeypair, importSolanaKeypairFromBytes, importEVMKeypair } from "./keygen.js";

/**
 * Default server configuration.
 */
export function defaultServerConfig(): ServerConfig {
  return {
    port: parseInt(process.env.VAULT_PORT ?? "9099", 10),
    host: process.env.VAULT_HOST ?? "127.0.0.1",
    apiToken: process.env.VAULT_API_TOKEN,
    cors: false,
    allowedOrigins: [],
    allowRemote: process.env.VAULT_ALLOW_REMOTE === "true",
  };
}

/**
 * Helper to get a single string from a request parameter.
 */
function getStringParam(req: Request, param: string): string | undefined {
  const val = req.params[param];
  return Array.isArray(val) ? val[0] : val;
}

/**
 * Helper to get a single string from request body.
 */
function getStringBody(body: Record<string, unknown>, key: string): string | undefined {
  const val = body[key];
  if (val === undefined) return undefined;
  if (Array.isArray(val)) return val[0];
  return typeof val === "string" ? val : undefined;
}

/**
 * Create an Express router for the vault API.
 */
export function createVaultRouter(vault: Vault, apiToken?: string): express.Router {
  const router = express.Router();
  router.use(authMiddleware(requireToken(apiToken)));
  router.use((_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });

  // ── Health ────────────────────────────────────────────────────────

  router.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ── Wallet CRUD ────────────────────────────────────────────────────

  // List all wallets
  router.get("/wallets", (_req: Request, res: Response) => {
    const wallets = vault.listWallets();
    res.json({ wallets });
  });

  // Get a specific wallet
  router.get("/wallets/:id", (req: Request, res: Response) => {
    const id = getStringParam(req, "id");
    if (!id) {
      return res.status(400).json({ error: "Missing wallet ID" });
    }
    const wallet = vault.getWallet(id);
    if (!wallet) {
      return res.status(404).json({ error: "Wallet not found" });
    }
    res.json({ wallet });
  });

  // Create a new wallet (generate keypair)
  router.post("/wallets", async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const id = getStringBody(body, "id");
      const label = getStringBody(body, "label");
      const chainType = getStringBody(body, "chainType") as ChainType | undefined;
      const chainId = typeof body.chainId === "number" ? body.chainId : 0;

      if (!label || !chainType) {
        return res.status(400).json({ error: "Missing required fields: label, chainType" });
      }

      let keypair;
      let address: string;

      if (chainType === "solana") {
        keypair = await generateSolanaKeypair();
        address = keypair.address;
      } else if (chainType === "evm") {
        keypair = await generateEVMKeypair();
        address = keypair.address;
      } else {
        return res.status(400).json({ error: `Unsupported chainType: ${chainType}` });
      }

      const entry = await vault.addWallet(id, label, chainType, chainId, address, keypair.privateKey);

      res.status(201).json({
        wallet: {
          id: entry.id,
          label: entry.label,
          chainType: entry.chainType,
          chainId: entry.chainId,
          address: entry.address,
          createdAt: entry.createdAt,
        },
      });
    } catch (err) {
      console.error("[VAULT] Error creating wallet:", err);
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Import an existing wallet
  router.post("/wallets/import", async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const id = getStringBody(body, "id");
      const label = getStringBody(body, "label");
      const chainType = getStringBody(body, "chainType") as ChainType | undefined;
      const chainId = typeof body.chainId === "number" ? body.chainId : 0;
      const privateKey = getStringBody(body, "privateKey");

      if (!label || !chainType || !privateKey) {
        return res.status(400).json({ error: "Missing required fields: label, chainType, privateKey" });
      }

      let keypair;
      let address: string;

      if (chainType === "solana") {
        // privateKey can be base58 or hex
        if (privateKey.startsWith("[")) {
          keypair = await importSolanaKeypairFromBytes(new Uint8Array(JSON.parse(privateKey)));
        } else {
          keypair = await importSolanaKeypair(privateKey);
        }
        address = keypair.address;
      } else if (chainType === "evm") {
        keypair = await importEVMKeypair(privateKey);
        address = keypair.address;
      } else {
        return res.status(400).json({ error: `Unsupported chainType: ${chainType}` });
      }

      const entry = await vault.addWallet(id, label, chainType, chainId, address, keypair.privateKey);

      res.status(201).json({
        wallet: {
          id: entry.id,
          label: entry.label,
          chainType: entry.chainType,
          chainId: entry.chainId,
          address: entry.address,
          createdAt: entry.createdAt,
        },
      });
    } catch (err) {
      console.error("[VAULT] Error importing wallet:", err);
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Pause wallet
  router.post("/wallets/:id/pause", async (req: Request, res: Response) => {
    try {
      const id = getStringParam(req, "id");
      if (!id) {
        return res.status(400).json({ error: "Missing wallet ID" });
      }
      await vault.pauseWallet(id);
      res.json({ status: "paused", id });
    } catch (err) {
      res.status(404).json({ error: (err as Error).message });
    }
  });

  // Unpause wallet
  router.post("/wallets/:id/unpause", async (req: Request, res: Response) => {
    try {
      const id = getStringParam(req, "id");
      if (!id) {
        return res.status(400).json({ error: "Missing wallet ID" });
      }
      await vault.unpauseWallet(id);
      res.json({ status: "unpaused", id });
    } catch (err) {
      res.status(404).json({ error: (err as Error).message });
    }
  });

  // Delete wallet
  router.delete("/wallets/:id", async (req: Request, res: Response) => {
    try {
      const id = getStringParam(req, "id");
      if (!id) {
        return res.status(400).json({ error: "Missing wallet ID" });
      }
      await vault.deleteWallet(id);
      res.json({ status: "deleted", id });
    } catch (err) {
      res.status(404).json({ error: (err as Error).message });
    }
  });

  // ── Vault Operations ───────────────────────────────────────────────

  // Import vault
  router.post("/vault/import", async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const data = getStringBody(body, "data");
      if (!data) {
        return res.status(400).json({ error: "Missing vault data" });
      }
      const imported = await vault.importVault(data);
      res.json({ status: "imported", count: imported });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  return router;
}

/** Require a nonempty, high-entropy operator-provisioned token. */
function requireToken(token?: string): string {
  if (!token || token.length < 32 || /\s/.test(token)) {
    throw new Error("VAULT_API_TOKEN must contain at least 32 non-whitespace characters");
  }
  return token;
}

export function authMiddleware(apiToken: string): (req: Request, res: Response, next: NextFunction) => void {
  const expected = createHash("sha256").update(requireToken(apiToken)).digest();
  return (req, res, next) => {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const supplied = createHash("sha256").update(auth.slice(7)).digest();
    if (!timingSafeEqual(supplied, expected)) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }
    next();
  };
}

export function corsMiddleware(origins: readonly string[] = []): (req: Request, res: Response, next: NextFunction) => void {
  const allowed = new Set(origins);
  for (const origin of allowed) {
    const parsed = new URL(origin);
    if (!["https:", "http:"].includes(parsed.protocol) || parsed.origin !== origin) {
      throw new Error("CORS requires explicit HTTP(S) origins");
    }
  }
  return (req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      res.vary("Origin");
      if (!allowed.has(origin)) {
        res.sendStatus(403);
        return;
      }
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      if (req.method === "OPTIONS") { res.sendStatus(204); return; }
    }
    next();
  };
}

export function createVaultApp(vault: Vault, config?: Partial<ServerConfig>): express.Application {
  const cfg = { ...defaultServerConfig(), ...config };
  const token = requireToken(cfg.apiToken);
  if (!["127.0.0.1", "::1"].includes(cfg.host) && cfg.allowRemote !== true) {
    throw new Error("Remote vault binding requires explicit VAULT_ALLOW_REMOTE=true and a trusted TLS proxy");
  }
  if (cfg.cors && !cfg.allowedOrigins?.length) throw new Error("CORS requires an explicit origin allowlist");
  const app = express();
  app.disable("x-powered-by");
  app.use(corsMiddleware(cfg.cors ? cfg.allowedOrigins : []));
  app.use("/api", authMiddleware(token), express.json({ limit: "1mb" }), createVaultRouter(vault, token));
  app.use((_err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
}

export async function startServer(vault: Vault, config?: Partial<ServerConfig>): Promise<express.Application> {
  const cfg = { ...defaultServerConfig(), ...config };
  const app = createVaultApp(vault, cfg);
  return new Promise((resolve, reject) => {
    const server = app.listen(cfg.port, cfg.host, () => {
      console.log(`[VAULT] Server listening on ${cfg.host}:${cfg.port}`);
      resolve(app);
    });
    server.once("error", reject);
  });
}
