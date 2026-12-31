import { defineConfig, devices } from "@playwright/test";

const CI = Boolean(process.env.CI);
const gl = { launchOptions: { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } };

export default defineConfig({
  testDir: "tests",
  timeout: 90_000,
  workers: 1, // the room is drawn in software here, so one at a time
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? "github" : "list",
  use: { baseURL: "http://localhost:4190", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], ...gl } },
    { name: "phone", use: { ...devices["Pixel 7"], ...gl } },
  ],
  webServer: { command: "npm start", url: "http://localhost:4190", reuseExistingServer: !CI },
});
