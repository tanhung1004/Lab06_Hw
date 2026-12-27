export const SUPPORTED_MCP_PROTOCOL_VERSIONS = new Set(['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05', '2024-10-07']);
export const isAllowedOrigin = (origin: string | undefined, allowedOrigins: ReadonlySet<string>) => Boolean(origin && allowedOrigins.has(origin));

export function validateTransportHeaders(origin: string | undefined, protocolVersion: string | undefined, allowedOrigins: ReadonlySet<string>) {
  if (!isAllowedOrigin(origin, allowedOrigins)) return { ok: false as const, status: 403, message: 'Forbidden origin' };
  if (!protocolVersion || !SUPPORTED_MCP_PROTOCOL_VERSIONS.has(protocolVersion)) return { ok: false as const, status: 400, message: 'Unsupported MCP-Protocol-Version' };
  return { ok: true as const };
}
