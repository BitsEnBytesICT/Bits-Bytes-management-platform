import { before, describe, it } from "node:test";
import AuthService from "../src/endpoints/auth/auth.service";
import { setupDatabase } from "../src/setupDatabases";
import assert from "node:assert/strict";
import { runMigrations } from "../src/common/migrationsLoader";
import { encrypt } from "../src/common/encryptorDecryptor";
import jwt from "jsonwebtoken";

describe("login", () => {
    const service = new AuthService();

    before(async () => {
        process.env.NODE_ENV = "DEVELOPMENT";
        process.env.DATABASE_TYPE = "sqllite";
        process.env.JWT_SECRET = "VERYSECURESECRET";
        process.env.ENCRYPTION_KEY = "b6424bcf211217cc99e17c27f1d36dafbe6ab3db75c65b3a10c3ab8162d1e2cd";

        try {
            await runMigrations();
        } catch {}
        try {
            setupDatabase();
        } catch {}
    });

    it("login with username and password", async () => {
        assert.ok(await service.login("support", "test123"));
    });

    it("login with username and password and verify token", async () => {
        const token = jwt.sign(
            { username: encrypt("support"), cookieExp: encrypt(Date.now() + 30 * 24 * 60 * 60 * 1000) },
            String(process.env.JWT_SECRET),
            { expiresIn: 900 },
        );
        await assert.doesNotReject(async () => {
            await service.verify(token, "");
        });
    });

    it("login with username and password and refresh token", async () => {
        const token = jwt.sign(
            { username: encrypt("support"), cookieExp: encrypt(Date.now() + 30 * 24 * 60 * 60 * 1000) },
            String(process.env.JWT_SECRET),
            { expiresIn: -1 },
        );
        assert.ok(await service.refresh(token));
    });

    it("verify api key", async () => {
        await assert.doesNotReject(async () => {
            await service.verify("", "test-api-key");
        });
    });
})
