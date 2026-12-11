// Vercel route entry (Node.js runtime — see the config note below). The
// implementation lives under ./mcp/; this file stays here so the deployed
// route URL (`/api/mcp`) doesn't move.

import { latestProtocolVersion, supportedProtocolVersions } from './mcp/constants';

// Node, not Edge: the edge bundle measured 1.02 MB (gzip-9), over the 1 MiB
// Hobby edge ceiling, and the first Vercel deploy failed on it
// (dpl_2jMuddRKE6gQTdBLLaJLxcHBeTwT). Node functions allow 250 MB, so the
// size gate no longer applies. Vercel's Node runtime calls a `default`
// export as (req, res), not as a Web Request (#4749, api/mcp-proxy.ts) —
// so this route exports per-method Web handlers and NO default, exactly
// like api/mcp-proxy.ts:1173. maxDuration 60 keeps slow downstream tool
// calls inside the Hobby allowance. Everything below this line is
// unchanged: the named re-exports are the test contract (notably
// `__testing__`, used by tests/mcp-tool-output-contracts.test.mjs).
export const config = { runtime: 'nodejs', maxDuration: 60 };

import handler from './mcp/handler';

export { handler as GET, handler as POST, handler as HEAD, handler as OPTIONS };
export { mcpHandler } from './mcp/handler';
export {
  applyPerMinuteLimit,
  buildAuthHeaders,
  PRODUCTION_DEPS,
  resolveAuthContext,
  runProPreChecks,
  wwwAuthHeader,
} from './mcp/auth';
export {
  JMESPATH_MAX_EXPR_BYTES,
  JMESPATH_MAX_OUTPUT_BYTES,
  MAX_JSON_RPC_BODY_BYTES,
  MCP_SUPPORTED_CLIENT_MATRIX,
  negotiateProtocolVersion,
  TOOL_DESCRIPTION_MAX_BYTES,
} from './mcp/constants';

// MCP_SUPPORTED_PROTOCOL_VERSIONS / MCP_PROTOCOL_VERSION snapshot the env at
// THIS module's load. They live here (not in ./mcp/constants) so dynamic
// re-imports of this file under different `process.env.MCP_PROTOCOL_FLOOR_2025_06_18`
// snapshots — see tests/mcp-protocol-version.test.mjs — observe the active
// value. ./mcp/constants's `negotiateProtocolVersion` re-reads env at call
// time, so the runtime handler returns the active value on every request
// regardless of when the shim was loaded.
// 2025-11-25 is negotiated by DEFAULT; MCP_PROTOCOL_2025_11_25=off and
// MCP_PROTOCOL_FLOOR_2025_06_18=off survive as `=off` kill-switches. Both
// snapshots call the same env-reading functions the handler uses.
export const MCP_SUPPORTED_PROTOCOL_VERSIONS: readonly string[] = supportedProtocolVersions();
export const MCP_PROTOCOL_VERSION: string = latestProtocolVersion();
export { dispatchToolsCall, executeTool } from './mcp/dispatch';
export { evaluateFreshness } from './mcp/freshness';
export { applyJmespath, JMESPATH_SCHEMA } from './mcp/jmespath';
export { reserveQuota } from './mcp/quota';
export {
  buildPublicTool,
  SUMMARY_SCHEMA,
  TOOL_LIST_BYTES,
  TOOL_LIST_RESPONSE,
  TOOL_REGISTRY,
} from './mcp/registry/index';
export {
  emitMcpRateLimitHit,
  emitTelemetry,
  MCP_DOWNSTREAM_TELEMETRY_KEYS,
  MCP_RATE_LIMIT_HIT_TELEMETRY_KEYS,
  MCP_TOOLCALL_TELEMETRY_KEYS,
  MCP_TOOLS_LIST_TELEMETRY_KEYS,
  principalIdForLog,
  telemetryEnabled,
} from './mcp/telemetry';
export type {
  ApplyJmespathResult,
  JmespathFailKind,
  McpAuthContext,
  McpHandlerDeps,
  PublicToolShape,
} from './mcp/types';
export { compressDescription, utf8ByteLength } from './mcp/utils';

export { buildPromptResponse, PROMPT_LIST_RESPONSE, PROMPT_REGISTRY } from './mcp/prompts/index';
export {
  buildPublicResourceResponse,
  buildResourceResponse,
  isPublicResourceUri,
  PUBLIC_RESOURCE_REGISTRY,
  RESOURCE_LIST_RESPONSE,
  RESOURCE_TEMPLATE_LIST_RESPONSE,
  TEMPLATE_RESOURCE_REGISTRY,
} from './mcp/resources/index';
export { CHOKEPOINT_SLUGS } from './mcp/resources/slugs';

// Test-only escape hatch. Exposes the TOOL_REGISTRY by REFERENCE so mutations
// inside `tests/mcp-tool-output-contracts.test.mjs` (which monkey-patches
// `_execute` on individual RPC tools) propagate through the live binding.
// PROMPT_REGISTRY + the resource registries follow the same live-binding
// contract so tests that monkey-patch one (e.g. sabotage cases) observe the
// same array the handler dispatches against. `RESOURCE_REGISTRY` maps to what
// `resources/list` surfaces (the concrete PUBLIC_RESOURCE_REGISTRY) so the
// capability-parity test's "advertised → non-empty registry" check stays
// aligned with the wire; the data-bearing URI templates are exposed
// separately as TEMPLATE_RESOURCE_REGISTRY.
import { PROMPT_REGISTRY as __PROMPT_REGISTRY } from './mcp/prompts/index';
import {
  PUBLIC_RESOURCE_REGISTRY as __PUBLIC_RESOURCE_REGISTRY,
  TEMPLATE_RESOURCE_REGISTRY as __TEMPLATE_RESOURCE_REGISTRY,
} from './mcp/resources/index';
import { TOOL_REGISTRY as __TOOL_REGISTRY } from './mcp/registry/index';
export const __testing__ = {
  TOOL_REGISTRY: __TOOL_REGISTRY,
  PROMPT_REGISTRY: __PROMPT_REGISTRY,
  RESOURCE_REGISTRY: __PUBLIC_RESOURCE_REGISTRY,
  PUBLIC_RESOURCE_REGISTRY: __PUBLIC_RESOURCE_REGISTRY,
  TEMPLATE_RESOURCE_REGISTRY: __TEMPLATE_RESOURCE_REGISTRY,
};
