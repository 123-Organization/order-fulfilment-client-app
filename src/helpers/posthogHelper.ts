import posthog from "posthog-js";

export interface ApiErrorPayload {
  /** Logical endpoint path, e.g. "v2/get-customer-details" or "submit-orders-v2". */
  endpoint: string;
  method?: string;
  statusCode?: number;
  errorMessage: string;
  accountKey?: string | number | null;
  extra?: Record<string, any>;
}

/**
 * Emit a standardized `api_error` event to PostHog for dashboards and alerting.
 * Never throws so telemetry cannot interfere with user-facing API handling.
 */
export function captureApiError({
  endpoint,
  method = "POST",
  statusCode,
  errorMessage,
  accountKey = null,
  extra = {},
}: ApiErrorPayload): void {
  try {
    posthog.capture("api_error", {
      endpoint,
      method,
      status_code: statusCode ?? null,
      error_message: errorMessage,
      account_key: accountKey,
      page_route: typeof window !== "undefined" ? window.location.hash || window.location.pathname : "",
      timestamp: new Date().toISOString(),
      ...extra,
    });
  } catch (err) {
    console.warn("[PostHog] Failed to capture api_error:", err);
  }
}

/**
 * Convenience helper for `!response.ok` branches: extracts a readable message
 * from an already-parsed error payload (if available) and records `api_error`.
 */
export function captureHttpResponseError(
  endpoint: string,
  method: string,
  statusCode: number,
  errorData?: any,
  extra?: Record<string, any>
): void {
  const message =
    typeof errorData === "string"
      ? errorData
      : errorData?.message ||
        errorData?.error?.Message ||
        errorData?.error?.message ||
        `HTTP ${statusCode}`;

  captureApiError({
    endpoint,
    method,
    statusCode,
    errorMessage: typeof message === "string" ? message : JSON.stringify(message),
    extra,
  });
}

/**
 * Sends one tagged test `api_error` event to PostHog so the event name
 * registers immediately in Insights and Alerts.
 */
export function sendTestApiError(endpoint = "v2/get-customer-details"): void {
  captureApiError({
    endpoint,
    method: "GET",
    statusCode: 500,
    errorMessage: "Manual PostHog test api_error event",
    extra: { is_test: true },
  });
  console.info("[PostHog] Sent test api_error event for endpoint:", endpoint);
}
