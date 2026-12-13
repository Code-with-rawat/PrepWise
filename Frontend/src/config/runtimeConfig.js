let runtimeConfig = null;

export async function loadRuntimeConfig() {
  const configFile = import.meta.env.DEV ? "/config.dev.json" : "/config.prod.json";
  const response = await fetch(configFile, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Failed to load runtime config: ${configFile}`);
  }

  runtimeConfig = await response.json();
  return runtimeConfig;
}

export function getRuntimeConfig() {
  if (!runtimeConfig) {
    throw new Error("Runtime config not loaded");
  }
  return runtimeConfig;
}

export function getApiUrl() {
  const apiUrl = getRuntimeConfig().apiUrl;

  if (!apiUrl || typeof apiUrl !== "string") {
    throw new Error("apiUrl missing in runtime config");
  }

  return apiUrl.replace(/\/+$/, "");
}
