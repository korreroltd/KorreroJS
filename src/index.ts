import type { KorreroConfig, PublicNotification } from "./types";
import { parseMessageToHTML, parseMessageToOneLineHTML } from "./richText";
import { KorreroColor } from "./colors";

/**
 * The main client for interacting with the Korrero service.
 */
export class KorreroJS {
  private config: Required<KorreroConfig>;
  private mediaQueryListener?: (event: MediaQueryListEvent) => void;
  private colorManager!: KorreroColor;

  /**
   * Initializes a new instance of the Korrero SDK.
   * @param options - Configuration options for the SDK.
   */
  constructor(options: KorreroConfig) {
    // Set default values
    this.config = {
      baseUrl: "https://api.korrero.com",
      environment: "production",
      colorSchema: "auto",
      ...options,
    };

    this._initializeColorSchema();
    this._setupColorSchemaListener();

    this._log("SDK Initialized. Environment:", this.config.environment);
  }

  /**
   * Initializes the color schema based on current settings.
   */
  private _initializeColorSchema(): void {
    if (this.config.colorSchema === "auto") {
      this.config.colorSchema = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches
        ? "dark"
        : "light";
    }

    // Initialize the color manager with default color schema
    this.colorManager = new KorreroColor(this.config.colorSchema);
  }

  /**
   * Sets up a listener for color scheme changes when using "auto" mode.
   */
  private _setupColorSchemaListener(): void {
    if (this.config.colorSchema === "auto") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

      this.mediaQueryListener = (event: MediaQueryListEvent) => {
        this.config.colorSchema = event.matches ? "dark" : "light";
        this.colorManager.setMode(this.config.colorSchema);
        this._log("Color schema updated to:", this.config.colorSchema);
        this._updateStyles();
      };

      mediaQuery.addEventListener("change", this.mediaQueryListener);
    }
  }

  /**
   * Updates the injected styles when color schema changes.
   */
  private _updateStyles(): void {
    const existingStyles = document.getElementById("korrero-styles");
    if (existingStyles) {
      existingStyles.remove();
      this._injectStyles();
    }
  }

  /**
   * Manually updates the color schema.
   * @param schema - The new color schema ("light", "dark", or "auto").
   */
  public updateColorSchema(schema: "light" | "dark" | "auto"): void {
    // Remove existing listener if switching away from auto
    if (this.config.colorSchema === "auto" && schema !== "auto") {
      this._removeColorSchemaListener();
    }

    this.config.colorSchema = schema;
    this._initializeColorSchema();

    // Set up new listener if switching to auto
    if (schema === "auto") {
      this._setupColorSchemaListener();
    }

    this._updateStyles();
    this._log("Color schema manually updated to:", this.config.colorSchema);
  }

  /**
   * Removes the color schema change listener.
   */
  private _removeColorSchemaListener(): void {
    if (this.mediaQueryListener) {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

      mediaQuery.removeEventListener("change", this.mediaQueryListener);

      this.mediaQueryListener = undefined;
    }
  }

  /**
   * Cleanup method to remove event listeners when the SDK is no longer needed.
   */
  public destroy(): void {
    this._removeColorSchemaListener();
    this._log("SDK destroyed and listeners removed.");
  }

  // ============== PUBLIC API (MANUAL USE) ==============

  /**
   * Fetches all notifications based on the API key's settings.
   * @returns A promise that resolves to an array of notifications.
   */
  public async getNotifications(): Promise<PublicNotification[]> {
    return this._fetchNotifications();
  }

  /**
   * Fetches only the currently active notifications.
   * @returns A promise that resolves to an array of active notifications.
   */
  public async getActiveNotifications(): Promise<PublicNotification[]> {
    const now = new Date();
    const allNotifications = await this._fetchNotifications();

    const activeNotifications = allNotifications.filter((notif) => {
      const startDate = new Date(notif.startDate);
      const endDate = notif.endDate ? new Date(notif.endDate) : null;
      return startDate <= now && (!endDate || now <= endDate);
    });

    this._log("Found", activeNotifications.length, "active notifications.");
    return activeNotifications;
  }

  /**
   * Tracks an interaction (impression or click) for a specific notification.
   * @param notificationId - The ID of the notification.
   * @param type - The type of interaction to track.
   */
  public async track(
    notificationId: string,
    type: "impression" | "click"
  ): Promise<void> {
    const url = `${this.config.baseUrl}/api/v1/public/track/${notificationId}`;
    this._log(`Tracking '${type}' for notification:`, notificationId);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });

      if (!response.ok) {
        this._log("Tracking failed. Status:", response.status);
      }
    } catch (error) {
      this._log("Tracking request failed.", error);
    }
  }

  // ============== PUBLIC API (AUTO-RENDERING) ==============

  /**
   * Automatically fetches and renders system preset notifications
   * (modal, top-banner, bottom-banner) if they are currently active.
   */
  public async renderAuto(): Promise<void> {
    this._log("Starting auto-render...");
    this._injectStyles();

    const notifications = await this.getActiveNotifications();

    // Group by system preset
    const presetsToShow: { [key: string]: PublicNotification | undefined } = {
      modal: undefined,
      "top-banner": undefined,
      "bottom-banner": undefined,
    };

    for (const notif of notifications) {
      if (presetsToShow.hasOwnProperty(notif.preset)) {
        const existing = presetsToShow[notif.preset];
        // If no notification for this preset exists, or if the new one started earlier, replace it.
        if (
          !existing ||
          new Date(notif.startDate) < new Date(existing.startDate)
        ) {
          presetsToShow[notif.preset] = notif;
        }
      }
    }

    // Render the chosen notifications
    if (presetsToShow.modal) this._renderModal(presetsToShow.modal);
    if (presetsToShow["top-banner"])
      this._renderBanner(presetsToShow["top-banner"], "top");
    if (presetsToShow["bottom-banner"])
      this._renderBanner(presetsToShow["bottom-banner"], "bottom");
  }
  /**
   * Renders a notification message to HTML.
   * @param message - The message to render. (JSON string or plain text)
   * @returns The rendered HTML.
   */
  public renderText(message: string): string {
    console.log(message);
    console.log(JSON.parse(message));
    return parseMessageToHTML(message);
  }

  /**
   * Renders a notification message to HTML (one line, skip Heading, paragraph, list, etc).
   * @param message - The message to render. (JSON string or plain text)
   * @returns The rendered HTML.
   */
  public renderTextOneLine(message: string): string {
    return parseMessageToOneLineHTML(message);
  }

  // ============== PRIVATE HELPERS ==============

  /**
   * Internal logger that only outputs messages in development environment.
   */
  private _log(message: string, ...args: any[]): void {
    if (this.config.environment === "development") {
      console.log("[KorreroJS]", message, ...args);
    }
  }

  /**
   * Performs the actual API call to fetch notifications.
   */
  private async _fetchNotifications(): Promise<PublicNotification[]> {
    const url = `${this.config.baseUrl}/api/v1/public/${this.config.apiKey}/notifications`;
    this._log("Fetching notifications from:", url);

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(
          `Failed to fetch notifications. Status: ${response.status}`
        );
      }
      return (await response.json()) as PublicNotification[];
    } catch (error) {
      this._log("Fetch failed.", error);
      return []; // Return empty array on failure
    }
  }

  /**
   * Renders a modal notification.
   */
  private _renderModal(notification: PublicNotification): void {
    // Check session storage to see if this modal was already closed
    if (sessionStorage.getItem(`korrero_modal_closed_${notification.id}`)) {
      this._log("Modal was already closed this session. Skipping.");
      return;
    }

    this.track(notification.id, "impression");

    const modalOverlay = document.createElement("div");
    modalOverlay.className = "korrero-modal-overlay";

    const modalContent = document.createElement("div");
    modalContent.className = "korrero-modal-content";
    modalContent.innerHTML = `
      <button class="korrero-modal-close">&times;</button>
      ${
        notification.image
          ? `<img src="${notification.image}" class="korrero-modal-image" />`
          : ""
      }
      <div class="korrero-modal-message">${this.renderText(
        notification.message
      )}</div>
    `;

    // Handle action button
    if (notification.action.type === "LINK") {
      const actionButton = document.createElement("a");
      
      // Parse action data if it's a JSON string
      let actionData = notification.action.data;
      if (typeof actionData === "string") {
        try {
          actionData = JSON.parse(actionData);
        } catch (e) {
          this._log("Failed to parse action data:", actionData);
          actionData = { url: "#", target: "_blank" };
        }
      }
      
      // Ensure actionData is not null and has required properties
      if (!actionData) {
        actionData = { url: "#", target: "_blank" };
      }
      
      actionButton.href = actionData.url || "#";
      actionButton.target = actionData.target || "_blank";
      actionButton.className = "korrero-modal-action";
      actionButton.innerText = "Learn More"; // You might want to customize this text
      actionButton.addEventListener("click", () =>
        this.track(notification.id, "click")
      );
      modalContent.appendChild(actionButton);
    }

    modalOverlay.appendChild(modalContent);
    document.body.appendChild(modalOverlay);

    // Handle closing
    const closeModal = () => {
      this._log("closeModal");
      document.body.removeChild(modalOverlay);
      sessionStorage.setItem(`korrero_modal_closed_${notification.id}`, "true");
    };

    // Close on X button click
    modalOverlay
      .querySelector(".korrero-modal-close")!
      .addEventListener("click", closeModal);

    // Close on overlay background click (but not on content)
    modalOverlay.addEventListener("click", (event) => {
      if (event.target === modalOverlay) {
        closeModal();
      }
    });
  }

  /**
   * Renders a top or bottom banner notification.
   */
  private _renderBanner(
    notification: PublicNotification,
    position: "top" | "bottom"
  ): void {
    this.track(notification.id, "impression");

    // check if banner is already closed
    if (sessionStorage.getItem(`korrero_banner_closed_${notification.id}`)) {
      this._log("Banner was already closed this session. Skipping.");
      return;
    }

    // check if notification is already rendered
    if (document.querySelector(`.korrero-banner-${position}`)) {
      this._log("Banner already rendered. Skipping.");
      return;
    }
    let clickable = false;
    // check if notification have no action
    if (notification.action.type !== "NO_ACTION") {
      clickable = true;
    }

    const banner = document.createElement("div");
    banner.className = `korrero-banner korrero-banner-${position} ${clickable ? "korrero-banner-clickable" : ""}`;
    banner.innerHTML = `<p>${this.renderTextOneLine(notification.message)}</p>`;

    // Add body class for margin adjustment
    document.body.classList.add(`korrero-has-${position}-banner`);

    if (notification.action.type === "LINK") {
      banner.style.cursor = "pointer";
      banner.addEventListener("click", () => {
        this.track(notification.id, "click");
        
        // Parse action data if it's a JSON string
        let actionData = notification.action.data;
        if (typeof actionData === "string") {
          try {
            actionData = JSON.parse(actionData);
          } catch (e) {
            this._log("Failed to parse action data:", actionData);
            actionData = { url: "#", target: "_blank" };
          }
        }
        
        // Ensure actionData is not null and has required properties
        if (!actionData) {
          actionData = { url: "#", target: "_blank" };
        }
        
        window.open(
          actionData.url || "#",
          actionData.target || "_blank"
        );
      });
    }
    if(notification.action.type === "CLOSE"){
      banner.addEventListener("click", () => {
        this.track(notification.id, "click");
        document.body.removeChild(banner);
        sessionStorage.setItem(`korrero_banner_closed_${notification.id}`, "true");
      });
    }

    document.body.appendChild(banner);
  }

  /**
   * Injects the necessary CSS for auto-rendered elements into the document head.
   */
  private _injectStyles(): void {
    // Remove existing styles if they exist (for color schema updates)
    const existingStyles = document.getElementById("korrero-styles");
    if (existingStyles) {
      existingStyles.remove();
    }

    const style = document.createElement("style");
    style.id = "korrero-styles";

    // Get colors from the KorreroColor manager
    const colors = this.colorManager.colors;

    style.innerHTML = `
       //we need to have some animation for the banner and modal
       @keyframes fadeIn {
         from { opacity: 0; }
         to { opacity: 1; }
       }
       @keyframes fadeOut {
         from { opacity: 1; }
         to { opacity: 0; }
       }
       
       /* Responsive styles using clamp() for smooth scaling */
       .korrero-banner {
         position: fixed;
         left: 0;
         right: 0;
         padding: clamp(0.75rem, 2vw, 1rem) clamp(1rem, 3vw, 3rem);
         background-color: ${colors.accentBackground}80;
         backdrop-filter: blur(15px);
         color: ${colors.text};
         text-align: center;
         z-index: 9999999;
         font-family: sans-serif;
         transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
         font-size: clamp(1rem, 2.5vw, 1.2rem);
         p{
           margin-block: 0;
         }
         &.korrero-banner-clickable:hover{
          cursor: pointer;
          background-color: ${colors.accentBackground}AF;
          border-color: ${colors.text}20;
         }
       }
       .korrero-banner-top { 
          top: 0; 
          border-bottom: 1px solid ${colors.text}20; 
          box-shadow: 0 5px 10px 0 ${colors.shadow};
          &.korrero-banner-clickable:hover{
            box-shadow: inset 0 0 10px 0 ${colors.shadow}, 0 5px 15px 0 ${colors.shadow};
            transform: translateY(-1px) scale(1.01);
          }
        }
       .korrero-banner-bottom { 
          bottom: 0; 
          border-top: 1px solid ${colors.text}20; 
          box-shadow: 0 -5px 10px 0 ${colors.shadow};
          &.korrero-banner-clickable:hover{
            box-shadow: inset 0 0 10px 0 ${colors.shadow}, 0 -5px 15px 0 ${colors.shadow};
            transform: translateY(1px) scale(1.01);
          }
        }
        
        /* Adjust body margins when banners are present */
        body.korrero-has-top-banner {
          margin-top: clamp(50px, 8vw, 60px) !important;
        }
        
        body.korrero-has-bottom-banner {
          margin-bottom: clamp(50px, 8vw, 60px) !important;
        }
       
       .korrero-modal-overlay {
         position: fixed;
         top: 0; left: 0; right: 0; bottom: 0;
         background-color: ${colors.overlay};
         backdrop-filter: blur(15px);
         display: flex;
         justify-content: center;
         align-items: center;
         z-index: 10000000;
         transition: background-color 0.2s ease, color 0.2s ease, opacity 0.2s ease;
         padding: clamp(1rem, 4vw, 4rem);
         &:hover{
          cursor: pointer;
         }
         .korrero-modal-content:hover{
          cursor: default;
         }
       }
       .korrero-modal-content {
         background-color: ${colors.background2}CF;
         border: 1px solid ${colors.borderColor};
         box-shadow: 0 0 20px 0 ${colors.shadow};
         color: ${colors.text};
         padding: clamp(1.5rem, 5vw, 2.5rem) clamp(1rem, 4vw, 2.5rem);
         border-radius: clamp(12px, 2vw, 24px);
         max-width: clamp(300px, 90vw, 600px);
         width: clamp(calc(100vw - 2rem), 90vw, calc(100vw - 8rem));
         position: relative;
         text-align: center;
         font-family: sans-serif;
         font-size: clamp(1rem, 2.5vw, 1.2rem);
         p{
            line-height: 1.5;
            margin-block: 0.5em;
         }
       }
        .korrero-modal-close {
           position: absolute;
           top: clamp(0.75rem, 2vw, 1.5rem); 
           right: clamp(0.75rem, 2vw, 1.5rem);
           background: transparent;
           border: none;
           font-size: clamp(1.5rem, 4vw, 2.5rem);
           cursor: pointer;
           color: ${colors.text};
           opacity: 0.8;
           transition: opacity 0.2s ease, color 0.2s ease;
           &:hover {
             opacity: 1;
             color: ${colors.accent};
           }
         }
         .korrero-modal-image { max-width: 100%; border-radius: 4px; margin-bottom: 15px; }
         .korrero-modal-message { 
           font-size: clamp(1rem, 2.5vw, 1.2rem); 
           /*margin: 0 0 clamp(1.25rem, 3vw, 2rem) 0; */
         }
         .korrero-modal-message .text-center { text-align: center; }
         .korrero-modal-message .text-left { text-align: left; }
         .korrero-modal-action {
           margin-top: 1rem;
           display: inline-block;
           padding: clamp(0.5rem, 2vw, 1rem) clamp(1rem, 3vw, 2rem);
           background-color: transparent;
           border: 2px solid ${colors.accent};
           color: ${colors.text};
           text-decoration: none;
           border-radius: clamp(8px, 1.5vw, 14px);
           font-size: clamp(1rem, 2.5vw, 1.2rem);
           font-weight: 500;
           transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
         }
         .korrero-modal-action:hover {
           background-color: ${colors.accentHover};
           border-color: ${colors.colors.white}30;
           color: ${colors.colors.white};
           box-shadow: 0 0 10px 0 ${colors.shadow};
         }
      .korrero-modal-message .rich-text-link{
        color: ${colors.accent};
        text-decoration: none;
        transition: color 0.2s ease;
        &:hover {
          color: ${colors.accentHover};
          text-decoration: underline;
        }
      }
      .korrero-modal-message .rich-text-text-style{
        &.red{
          color: ${colors.colors.red};
        }
        &.green{
          color: ${colors.colors.green};
        } 
        &.blue{
          color: ${colors.colors.blue};
        }
        &.yellow{
          color: ${colors.colors.yellow};
        }
        &.grey{
          color: ${colors.colors.grey};
        }
        &.purple{
          color: ${colors.colors.purple};
        }
        &.orange{
          color: ${colors.colors.orange};
        }
        &.brown{
          color: ${colors.colors.brown};
        }
        &.pink{
          color: ${colors.colors.pink};
        }
        &.lime{
          color: ${colors.colors.lime};
        }
        &.teal{
          color: ${colors.colors.teal};
        }
        &.cyan{
          color: ${colors.colors.cyan};
        }
        &.indigo{
          color: ${colors.colors.indigo};
        }
        &.black{
          color: ${colors.colors.black};
        }
        &.white{
          color: ${colors.colors.white};
        }
      }
      .korrero-modal-message .rich-text-highlight {
        padding: 2px 4px;
        border-radius: 4px;
        margin: -2px -4px;
        &.red{
          background-color: ${colors.highlight.red};
          color: ${colors.colors.white}
        }
        &.green{
          background-color: ${colors.highlight.green};
          color: ${colors.colors.white}
        }
        &.blue{
          background-color: ${colors.highlight.blue};
          color: ${colors.colors.white}
        }
        &.yellow{
          background-color: ${colors.highlight.yellow};
          color: ${colors.colors.black}
        }
        &.grey{
          background-color: ${colors.highlight.grey};
          color: ${colors.colors.white}
        }
        &.purple{
          background-color: ${colors.highlight.purple};
          color: ${colors.colors.white}
        }
        &.orange{
          background-color: ${colors.highlight.orange};
          color: ${colors.colors.white}
        }
        &.brown{
          background-color: ${colors.highlight.brown};
          color: ${colors.colors.white}
        }
        &.pink{
          background-color: ${colors.highlight.pink};
          color: ${colors.colors.black}
        }
        &.lime{
          background-color: ${colors.highlight.lime};
          color: ${colors.colors.black}
        }
        &.teal{
          background-color: ${colors.highlight.teal};
          color: ${colors.colors.black}
        }
        &.cyan{
          background-color: ${colors.highlight.cyan};
          color: ${colors.colors.black}
        }
        &.indigo{
          background-color: ${colors.highlight.indigo};
          color: ${colors.colors.white}
        }
        &.black{
          background-color: ${colors.highlight.black};
          color: ${colors.colors.white}
        }
        &.white{
          background-color: ${colors.highlight.white};
          color: ${colors.colors.black}
        }
      }
    `;
    document.head.appendChild(style);
  }
}
