import "dotenv/config";
import { defineConfig as ormConfig, postgres15, postgresDriver } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

export default definePrismaConfig({
  orm: ormConfig({
    contract: { path: "./prisma/contract.prisma", requiredCapabilities: [...postgres15, ...postgresDriver] },
    db: process.env.DATABASE_URL ? { connection: process.env.DATABASE_URL } : {},
  }),
});
