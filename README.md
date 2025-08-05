# KorreroJS

The official JavaScript SDK for easily integrating **[Korrero](korrero.com)** notifications into your website or web application.

## ✨ Features

* **Automatic Rendering:** Instantly display banners and modals with zero configuration.
* **Manual Mode:** Fetch notification data and integrate it into your own custom UI.
* **Adaptive Theming:** Automatic detection of the user's system light/dark theme, with manual overrides.
* **Rich Text Support:** Renders formatted messages created with a rich text editor.
* **Interaction Tracking:** Built-in analytics for impressions and clicks.
* **Zero Dependencies:** Lightweight and fast, without requiring any external libraries.

## 🚀 Installation

You can install the library via npm or include it directly from a CDN.

### Using npm

```bash
npm install korrero-js
```

### Using a CDN

Include the script in your HTML file before the closing `</body>` tag.

```html
<script src="https://cdn.jsdelivr.net/npm/korrero-js/dist/korrero-js.umd.min.js"></script>
```

## 🛠️ Usage

### Quick Start (Auto Mode)

This is the simplest way to get started. The SDK will automatically fetch, filter, and display active system notifications (banners, modals).

```html
<script src="https://cdn.jsdelivr.net/npm/korrero-js/dist/korrero-js.umd.min.js"></script>
<script>
  // Initialize the SDK with your API key
  const korrero = new KorreroJS({
    apiKey: 'your_project_api_key_here',
    environment: 'development' // Use for debugging
  });

  // This single method does all the magic
  korrero.renderAuto();
</script>
```

### Advanced Usage (Manual Mode)

For full customization, you can fetch notification data and render it within your own UI.

```javascript
import { KorreroJS } from 'korrero-js';

const korrero = new KorreroJS({
  apiKey: 'your_project_api_key_here',
  environment: 'development',
});

const notificationsContainer = document.getElementById('my-custom-notifications');

async function displayCustomNotifications() {
  // 1. Get only currently active notifications
  const activeNotifications = await korrero.getActiveNotifications();

  for (const notif of activeNotifications) {
    // 2. Create your own custom HTML
    const card = document.createElement('div');
    card.className = 'my-notification-card';
  
    // Use the helper to render formatted text
    card.innerHTML = korrero.renderText(notif.message);

    notificationsContainer.appendChild(card);

    // 3. Manually track the impression
    await korrero.track(notif.id, 'impression');

    // 4. Add a click handler
    card.addEventListener('click', () => {
      korrero.track(notif.id, 'click');
      // ... your logic for the action
    });
  }
}

displayCustomNotifications();
```

### 🎨 Theme Management

You can dynamically manage the color scheme for auto-rendered components.

```javascript
const korrero = new KorreroJS({
  apiKey: 'your_project_api_key_here',
  colorSchema: 'auto' // 'auto', 'light', or 'dark'
});

// Start the auto-rendering
korrero.renderAuto();

// Example: Change theme on a button click
const themeToggleButton = document.getElementById('theme-toggle');
let isDark = true;

themeToggleButton.addEventListener('click', () => {
  isDark = !isDark;
  korrero.updateColorSchema(isDark ? 'dark' : 'light');
});
```

## 📚 API Reference

### `new KorreroJS(config)`

Creates a new SDK instance.

#### `KorreroConfig`

| Option          | Type                               | Default                       | Description                                                                     |
| --------------- | ---------------------------------- | ----------------------------- | ------------------------------------------------------------------------------- |
| `apiKey`      | `string`                         | **Required**            | Your project's public API key.                                                  |
| `environment` | `'production'` `'development'` | `'production'`              | Enables detailed console logs for debugging.                                    |
| `baseUrl`     | `string`                         | `'https://api.korrero.com'` | The base URL for the Korrero API.                                               |
| `colorSchema` | `'light'` `'dark'` `'auto'`  | `'auto'`                    | The color scheme for auto-rendered components.`'auto'` uses the system theme. |

---

### Instance Methods

* **`renderAuto(): Promise<void>`**
  Automatically fetches and renders system notifications (modals, banners).
* **`getNotifications(): Promise<PublicNotification[]>`**
  Fetches all notifications based on your API key's settings.
* **`getActiveNotifications(): Promise<PublicNotification[]>`**
  Fetches only the currently active notifications.
* **`track(notificationId: string, type: 'impression' | 'click'): Promise<void>`**
  Sends an interaction event (impression or click) for the specified notification.
* **`renderText(message: string): string`**
  Parses a formatted message (JSON or plain text) and returns a complete HTML string.
* **`renderTextOneLine(message: string): string`**
  Does the same as `renderText` but strips block-level elements (paragraphs, headings) to produce a single line of text.
* **`updateColorSchema(schema: 'light' | 'dark' | 'auto'): void`**
  Allows you to dynamically change the color scheme.
* **`destroy(): void`**
  Removes all event listeners created by the SDK (e.g., for system theme tracking). Use when unmounting a component in an SPA.

## 🧑‍💻 Development

* **`npm run dev`** — Start the local development server for testing.
* **`npm run build`** — Build the final library version into the `dist` folder.
* **`npm run docs`** — Generate HTML documentation from code comments into the `docs` folder.
