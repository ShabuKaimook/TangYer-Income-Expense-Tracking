/** The only file that reads `import.meta.env`. Everyone can read `VITE_` values, so never put a secret here. */
const loadEnv = () => {
  const readApiUrl = () => {
    const url = import.meta.env.VITE_API_URL || "/api";
    return url.replace(/\/$/, "");
  };

  return {
    /** Used once the pages are connected to the API. */
    apiUrl: readApiUrl(),
    isDev: Boolean(import.meta.env.DEV),
  };
};

export const env = loadEnv();
