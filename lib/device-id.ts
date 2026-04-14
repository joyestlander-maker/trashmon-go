/**
 * Device ID and color management for session tracking
 * Each device gets a unique ID and color for identification
 */

const DEVICE_ID_KEY = "trashmon_device_id";
const DEVICE_COLOR_KEY = "trashmon_device_color";

// Predefined colors for devices
const DEVICE_COLORS = [
  "#FF6B6B", // Red
  "#4ECDC4", // Teal
  "#45B7D1", // Blue
  "#FFA07A", // Light Salmon
  "#98D8C8", // Mint
  "#F7DC6F", // Yellow
  "#BB8FCE", // Purple
  "#85C1E2", // Light Blue
  "#F8B88B", // Peach
  "#A9DFBF", // Light Green
];

/**
 * Get or create a unique device ID
 * Stored in localStorage so it persists across sessions
 */
export function getDeviceId(): string {
  if (typeof window === "undefined") {
    return "server";
  }

  let deviceId = localStorage.getItem(DEVICE_ID_KEY);

  if (!deviceId) {
    // Generate a new device ID
    deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  return deviceId;
}

/**
 * Get or create a color for this device
 * Uses the device ID to consistently assign the same color
 */
export function getDeviceColor(): string {
  if (typeof window === "undefined") {
    return "#000000";
  }

  let color = localStorage.getItem(DEVICE_COLOR_KEY);

  if (!color) {
    // Generate a color based on device ID hash
    const deviceId = getDeviceId();
    const hash = deviceId.split("").reduce((acc, char) => {
      return acc + char.charCodeAt(0);
    }, 0);

    color = DEVICE_COLORS[hash % DEVICE_COLORS.length];
    localStorage.setItem(DEVICE_COLOR_KEY, color);
  }

  return color;
}

/**
 * Reset device ID and color (for testing)
 */
export function resetDeviceId(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(DEVICE_ID_KEY);
    localStorage.removeItem(DEVICE_COLOR_KEY);
  }
}
