/** Public operator / business email — all Agent Gate contact */
export const OPERATOR_EMAIL = "trefongwork@gmail.com";

export function mailtoOperator(subject: string, body?: string): string {
  const q = new URLSearchParams({ subject });
  if (body) q.set("body", body);
  return `mailto:${OPERATOR_EMAIL}?${q.toString()}`;
}
