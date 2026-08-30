import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Source-level regression test for the two web-startup fixes that solved the
 * endless loading problem in the browser build:
 *
 * 1. The root route (app/index.tsx) must render the existing welcome screen
 *    directly instead of waiting for an asynchronous redirect behind an
 *    ActivityIndicator.
 * 2. app/welcome.tsx must not create an audio player during server rendering.
 *    The browser-only Audio constructor does not exist in the Node rendering
 *    environment, so `useAudioPlayer(...)` must only run inside a child
 *    component that is mounted after the welcome screen has mounted in the
 *    browser.
 */

const appDir = resolve(__dirname, "..", "app");
const indexSource = readFileSync(resolve(appDir, "index.tsx"), "utf8");
const welcomeSource = readFileSync(resolve(appDir, "welcome.tsx"), "utf8");

describe("root route (app/index.tsx)", () => {
  it("renders the welcome screen directly", () => {
    expect(indexSource).toContain('import WelcomeScreen from "./welcome"');
    expect(indexSource).toContain("export default WelcomeScreen");
  });

  it("does not gate the root route behind an async redirect or spinner", () => {
    expect(indexSource).not.toContain("ActivityIndicator");
    expect(indexSource).not.toContain("router.replace");
    expect(indexSource).not.toContain("loadGameState");
  });
});

describe("welcome screen (app/welcome.tsx)", () => {
  it("does not create an audio player at the top level of WelcomeScreen", () => {
    const welcomeBody = welcomeSource.slice(
      welcomeSource.indexOf("export default function WelcomeScreen"),
    );
    expect(welcomeBody).not.toContain("useAudioPlayer");
  });

  it("defers audio initialization to a mounted child component", () => {
    // The audio hook lives in a dedicated child component...
    expect(welcomeSource).toContain("function WelcomeAudioControls");
    const childBody = welcomeSource.slice(
      welcomeSource.indexOf("function WelcomeAudioControls"),
      welcomeSource.indexOf("export default function WelcomeScreen"),
    );
    expect(childBody).toContain("useAudioPlayer");

    // ...and that child is only rendered after the component has mounted.
    expect(welcomeSource).toContain("isMounted");
    expect(welcomeSource).toContain("setIsMounted(true)");
    expect(welcomeSource).toContain("{isMounted ? <WelcomeAudioControls /> : null}");
  });
});
