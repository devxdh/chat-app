export function isPostgresError(err: unknown): err is { name: string, code: string } {
  return (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    "code" in err
  );
}
