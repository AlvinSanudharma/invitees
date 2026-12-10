type SchemaField = { key: string; type?: string; default?: unknown };

export function schemaFields(schema: unknown): SchemaField[] {
  if (!schema || typeof schema !== "object") return [];
  const fields = (schema as { fields?: unknown }).fields;
  if (!Array.isArray(fields)) return [];
  return fields.filter((field): field is SchemaField => typeof field === "object" && field !== null && typeof (field as SchemaField).key === "string");
}

export function initialInvitationContent(schema: unknown): Record<string, unknown> {
  return Object.fromEntries(schemaFields(schema).map((field) => [field.key, field.default ?? (field.type === "boolean" ? false : "")]));
}

export function validateInvitationContent(content: unknown, schema: unknown): Record<string, unknown> {
  const source = content && typeof content === "object" ? content as Record<string, unknown> : {};
  const allowed = new Set(schemaFields(schema).map((field) => field.key));
  return Object.fromEntries(Object.entries(source).filter(([key]) => allowed.has(key)));
}
