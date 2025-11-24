// import { PrismaClient } from "@prisma/client";
// const prisma = new PrismaClient();

// export default prisma;

import dotenv from "dotenv";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { withAccelerate } from "@prisma/extension-accelerate";

// Load environment variables from .env.local
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

const prisma = new PrismaClient({
  accelerateUrl: process.env.ACCELERATE_URL || process.env.DATABASE_URL,
}).$extends(withAccelerate());

export default prisma;
