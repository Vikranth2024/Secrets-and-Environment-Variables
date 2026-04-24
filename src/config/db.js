// src/config/db.js
// Prisma client configuration

const { PrismaClient } = require("@prisma/client");

// ============================================================
// FIX #1: Removed the hardcoded database URL.
// Now reads from process.env.DATABASE_URL which is set via
// .env locally and via Render dashboard in production.
// ============================================================

const prisma = new PrismaClient();

module.exports = prisma;
