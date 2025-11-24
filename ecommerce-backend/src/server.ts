import dotenv from "dotenv";
import path from "path";
import { Server } from "http";
import app from "./app";

// Load environment variables from .env.local
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

const port = process.env.PORT || 5000;

async function main() {
  const server: Server = app.listen(port, () => {
    console.log("Server is running on port ", port);
  });
}

// Only start the server if not in serverless environment
if (process.env.VERCEL !== "1") {
  main();
}

// Export for Vercel serverless
export default app;
