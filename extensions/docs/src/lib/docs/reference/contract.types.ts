// The parts of an OpenAPI 3.1 document and of an MCP tool list that the reference reads.
export interface JsonSchema {
  $ref?: string;
  type?: string | string[];
  const?: unknown;
  default?: unknown;
  enum?: unknown[];
  format?: string;
  minimum?: number;
  maximum?: number;
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  oneOf?: JsonSchema[];
  anyOf?: JsonSchema[];
  allOf?: JsonSchema[];
}

export type Content = Record<string, { schema?: JsonSchema }>;

export interface Parameter {
  $ref?: string;
  name?: string;
  in?: string;
  required?: boolean;
  description?: string;
  schema?: JsonSchema;
}

export interface ContractOperation {
  summary?: string;
  security?: Record<string, string[]>[];
  parameters?: Parameter[];
  requestBody?: { content: Content };
  responses: Record<string, { description?: string; content?: Content }>;
  'x-agentage-admin'?: string;
}

export interface OpenApi {
  info: { version: string };
  paths: Record<string, Record<string, ContractOperation>>;
  components?: Record<string, unknown>;
}

export interface ContractTool {
  name: string;
  scope: string;
  description?: string;
  /** Absent when the MCP endpoint of the host wants a token. */
  inputSchema?: JsonSchema;
}
