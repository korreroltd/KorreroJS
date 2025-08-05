// =================================================================
// SECTION 0: Skeleton
// =================================================================

// Select the main app container
const app = document.getElementById('app');
const theme = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches
    ? "dark"
    : "light";
const skeletonStyles = `
  body {
    background-color: ${theme === "dark" ? "#06192A" : "#f8f9fa"};
  }

  .skeleton {
    opacity: 0.7;
    background-color:rgb(98, 98, 98);
    border-radius: 4px;
  }

  .market-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    font-family: sans-serif;
  }

  .market-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
  }

  .skeleton-logo {
    width: 120px;
    height: 40px;
  }

  .skeleton-search {
    width: 300px;
    height: 40px;
  }

  .market-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 20px;
  }

  .skeleton-card {
    background-color: ${theme === "dark" ? "#161d26" : "#fff"};
    border: 1px solid #e0e0e020;
    border-radius: 8px;
    padding: 16px;
  }
  
  .skeleton-image {
    width: 100%;
    height: 180px;
    margin-bottom: 12px;
  }

  .skeleton-title {
    width: 80%;
    height: 20px;
    margin-bottom: 8px;
  }

  .skeleton-text {
    width: 100%;
    height: 12px;
    margin-bottom: 6px;
  }

  .skeleton-button {
    width: 100px;
    height: 36px;
    margin-top: 12px;
  }
`;

const skeletonHTML = `
  <div class="market-container">
    <header class="market-header">
      <div class="skeleton skeleton-logo"></div>
      <div class="skeleton skeleton-search"></div>
    </header>
    <main class="market-grid">
      ${Array(32).fill(0).map(() => `
        <div class="skeleton-card">
          <div class="skeleton skeleton-image"></div>
          <div class="skeleton skeleton-title"></div>
          <div class="skeleton skeleton-text"></div>
          <div class="skeleton skeleton-text" style="width: 90%;"></div>
          <div class="skeleton skeleton-button"></div>
        </div>
      `).join('')}
    </main>
  </div>
`;

// Inject the styles into the document's head
const styleSheet = document.createElement("style");
styleSheet.innerText = skeletonStyles;
document.head.appendChild(styleSheet);

// Inject the HTML into the app container
if (app) {
  app.innerHTML = skeletonHTML;
}

// =================================================================


import { KorreroJS } from './index';

const a_very_real_api_key = 'WRITE_API_HERE';

/**
 * ----------------------------------------------------------------
 * 🧪 TESTING GROUND
 *
 * Uncomment one of the sections below to test the SDK.
 * Then run `npm run dev` and check your browser and console.
 * ----------------------------------------------------------------
 */

// =================================================================
// 🚀 SECTION 1: Test Auto-Rendering Mode
// =================================================================
// This is the simplest way to use the SDK. It will automatically
// fetch, filter, and render banners and modals on the page.

const korreroAuto = new KorreroJS({
  apiKey: a_very_real_api_key,
  environment: 'development', // Use 'development' to see logs
});

// This single line does all the magic for auto mode.
korreroAuto.renderAuto();


//console.log('MANUAL MODE');

// =================================================================
// 👨‍💻 SECTION 2: Test Manual Data-Fetching Mode (Uncomment to use)
// =================================================================
/*
const korreroManual = new KorreroJS({
  apiKey: a_very_real_api_key,
  environment: 'development',
});

// This is an example of how a developer would use the manual functions.
async function useCustomImplementation() {
  console.log('Fetching notifications manually...');
  
  // 1. Get only the currently active notifications
  const notifications = await korreroManual.getActiveNotifications();
  console.log('Received active notifications:', notifications);

  if (notifications.length > 0) {
    const firstNotification = notifications[0];
    
    // 2. You would render your custom UI here.
    // For this test, we'll just log it and update the page title.
    document.title = `Korrero: ${firstNotification.message}`;
    console.log(`Pretending to render a custom UI for: "${firstNotification.message}"`);
    
    // 3. Manually track an impression
    console.log('Manually tracking impression...');
    await korreroManual.track(firstNotification.id, 'impression');
  } else {
    console.log('No active notifications to display.');
  }
}

useCustomImplementation();
*/