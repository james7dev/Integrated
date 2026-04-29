/**
 * Defines log levels used for sending structured logs and events to Sentry.
 */
export enum SENTRY_LOG_LEVEL {
  /**
   * Use when the application encounters an unrecoverable error.
   *
   * Examples:
   * - Unhandled exceptions
   * - System crashes
   * - Critical failures that stop core functionality
   *
   * Typically triggers an alert in Sentry.
   */
  ERROR = "ERROR",

  /**
   * Use for general informational messages.
   *
   * Examples:
   * - User successfully created
   * - Background job completed
   * - Feature flag evaluated
   *
   * Helpful for tracing normal application flow.
   */
  INFO = "INFO",

  /**
   * Use when something unexpected happens but the system can still continue.
   *
   * Examples:
   * - Retry attempts
   * - Deprecated API usage
   * - Validation warnings
   *
   * Should be monitored but does not require immediate action.
   */
  WARNING = "WARNING",

  /**
   * Use for very detailed diagnostic information.
   *
   * Examples:
   * - Method entry/exit
   * - Payload inspection
   * - Debugging complex flows
   *
   * Usually enabled only in development or troubleshooting sessions.
   */
  TRACE = "TRACE",

  /**
   * Use for severe, system-level failures requiring immediate attention.
   *
   * Examples:
   * - Database unavailable
   * - Corrupted critical data
   * - Security breaches
   *
   * Highest severity level in Sentry.
   */
  FATAL = "FATAL"
}
