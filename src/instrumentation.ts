export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && !process.env.ADMIN_PASSWORD) {
    console.warn("[admin] ADMIN_PASSWORD is not set. Admin sign-in is disabled. See .env.example.");
  }
}
