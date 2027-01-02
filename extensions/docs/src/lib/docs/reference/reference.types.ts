import type { HttpMethod } from '../types.js';

/** What a caller needs: nothing, an optional token, or one scope of the extension. */
export type RouteScope = 'public' | 'optional' | 'read' | 'write' | 'admin';

export interface RefSource {
  id: string;
  host: string;
  label: string;
  /** The whole extension is for an admin. */
  admin: boolean;
  text: string;
}

export interface RefField {
  name: string;
  /** Where it goes: `path`, `query`, `header`, `body`, or `input` of a tool. */
  in: string;
  type: string;
  required: boolean;
  description: string;
}

export interface RefBody {
  /** A body that is not JSON is a file or a raw stream. */
  json: boolean;
  fields: RefField[];
  example?: unknown;
}

export interface RefAnswer {
  status: string;
  contentType?: string;
  /** An example from the schema; absent when the contract does not describe the data. */
  example?: unknown;
}

export interface RefRoute {
  method: HttpMethod;
  path: string;
  summary: string;
  scope: RouteScope;
  admin: boolean;
  /** An admin route that the wide admin session does not open. */
  own: boolean;
  /** Only the signed-in page of its app may call it. */
  pageOnly: boolean;
  params: RefField[];
  body?: RefBody;
  answer: RefAnswer;
  errors: { status: string; code: string }[];
}

export interface RefTool {
  name: string;
  scope: RouteScope;
  admin: boolean;
  description: string;
  /** Absent when the host does not show the inputs without a token. */
  inputs?: RefField[];
}

export interface RefExtension extends RefSource {
  version: string;
  routes: RefRoute[];
  tools: RefTool[];
}
