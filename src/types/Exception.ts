export interface BackendError {
  code: string;
  message: string;
  params: unknown[];
  severity: "I" | "W" | "E";
  stackTrace: string | null;
  header: string | null;
}

export class BackendException extends Error implements BackendError {
  code: string;
  params: unknown[];
  severity: "I" | "W" | "E";
  stackTrace: string | null;
  header: string | null;

  constructor(err: Partial<BackendError> | Error) {
    const message =
      (err as BackendError)?.message ??
      (err as Error)?.message ??
      "Unknown error";

    super(message);
    this.name = "BackendException";

    this.code = (err as BackendError)?.code ?? "unknown_error";
    this.params = (err as BackendError)?.params ?? [];
    this.severity = (err as BackendError)?.severity ?? "E";
    this.stackTrace = (err as BackendError)?.stackTrace ?? null;
    this.header = (err as BackendError)?.header ?? null;
  }

  static async fromResponse(res: Response): Promise<BackendException> {
    let errorData: any;
    try {
      errorData = await res.json();
    } catch {
      const text = await res.text();
      errorData = { code: "unknown_error", message: text };
    }

    return new BackendException({
      code: errorData.code ?? "unknown_error",
      message: errorData.message ?? "Unexpected backend error",
      params: errorData.params ?? [],
      severity: errorData.severity ?? "E",
      stackTrace: errorData.stackTrace ?? null,
      header: errorData.header ?? null,
    });
  }
}
