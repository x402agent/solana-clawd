/**
 * @agentwallet/core — E2B Sandbox Deployment
 * Deploy vault server into E2B sandbox for remote agent access
 */

import type { E2BSandboxConfig, SandboxInstance } from "../types.js";

/**
 * E2B sandbox deployment manager.
 */
export class E2BDeployer {
  private config: E2BSandboxConfig;

  constructor(config: E2BSandboxConfig) {
    this.config = {
      timeout: 300,
      port: 9099,
      ...config,
    };
  }

  /**
   * Deploy the vault server to an E2B sandbox.
   * Returns the sandbox instance with connection URL.
   */
  async deploy(): Promise<SandboxInstance> {
    throw new Error("Remote vault deployment disabled pending authenticated transport validation");
  }

  /**
   * Connect to an existing E2B sandbox.
   */
  async connect(sandboxId: string): Promise<SandboxInstance> {
    try {
      const { Sandbox } = await import("e2b");

      const sandbox = await Sandbox.connect(sandboxId, {
        apiKey: this.config.apiKey,
      });

      const port = this.config.port ?? 9099;
      const sandboxUrl = `https://${sandbox.sandboxId}-${port}.e2b.dev`;

      return {
        provider: "e2b",
        id: sandbox.sandboxId,
        url: sandboxUrl,
        status: "running",
        createdAt: new Date().toISOString(),
      };
    } catch (err) {
      throw new Error(`Failed to connect to sandbox: ${(err as Error).message}`);
    }
  }

  /**
   * Stop an E2B sandbox.
   */
  async stop(sandboxId: string): Promise<void> {
    try {
      const { Sandbox } = await import("e2b");

      const sandbox = await Sandbox.connect(sandboxId, {
        apiKey: this.config.apiKey,
      });

      // E2B sandbox will timeout automatically
      console.log(`[E2B] Sandbox will timeout: ${sandboxId}`);
    } catch (err) {
      console.warn(`[E2B] Failed to stop sandbox: ${(err as Error).message}`);
    }
  }
}

/**
 * Deploy to E2B sandbox (convenience function).
 */
export async function deployToE2B(config: E2BSandboxConfig): Promise<SandboxInstance> {
  const deployer = new E2BDeployer(config);
  return deployer.deploy();
}