# Homework 2 Agent Rules

- Use only the three registered tools in this homework's MCP server.
- `scan_env_secrets` and `audit_wcag_route` are read-only. Never return credential values from a scan.
- `propose_a11y_patch` may read a repository file and return a unified diff. It must never write or apply a patch.
- Require `toolApproval: { propose_a11y_patch: 'user-approval' }` in the ToolLoopAgent and stop the run when approval is denied.
- Set an explicit loop bound of 15 steps.
- Keep MCP stdio stdout reserved for protocol messages. Send diagnostics to stderr only.
- Treat demo content and audit results as unverified until produced by the corresponding tool.
