/**
 * Configuration options for initializing the Korrero SDK.
 */
export interface KorreroConfig {
  /** Your project's public API key. */
  apiKey: string;

  /**
   * The operating environment.
   * 'production': No logs will be shown in the console.
   * 'development': Detailed logs will be shown for debugging.
   * @default 'production'
   */
  environment?: "production" | "development";

  /**
   * The base URL for the Korrero API.
   * @default 'https://api.korrero.com'
   */
  baseUrl?: string;

  /**
   * The color schema to use.
   * @default 'auto'
   */
  colorSchema?: "light" | "dark" | "auto";
}

/**
 * Represents the structure of a notification action.
 */
export interface NotificationAction {
  type: "LINK" | "NO_ACTION" | "CLOSE";
  data: {
    url: string;
    target: "_blank" | "_self";
  } | null;
}

/**
 * Represents a public notification object returned from the API.
 */
export interface PublicNotification {
  id: string;
  message: string; // JSON string or plain text
  image: string | null;
  action: NotificationAction;
  preset: "default" | "top-banner" | "bottom-banner" | "modal" | string; // Allows for custom presets
  startDate: string;
  endDate: string | null;
}
