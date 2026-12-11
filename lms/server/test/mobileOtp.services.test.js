import assert from "node:assert/strict";
import crypto from "node:crypto";
import { test } from "node:test";

import { createMobileOtpService } from "../src/services/auth/otp/otp.services.js";

test("mobile OTP is stored in Redis and can be verified by another process", async () => {
  const values = new Map();
  const redis = {
    async set(key, value, mode, ttl) {
      assert.equal(mode, "EX");
      assert.equal(ttl, 300);
      values.set(key, value);
    },
    async get(key) {
      return values.get(key) ?? null;
    },
    async del(key) {
      values.delete(key);
    },
  };
  const requests = [];
  const service = createMobileOtpService({
    redis,
    apiKey: "test-key",
    randomInt: () => 123456,
    fetchImpl: async (_url, options) => {
      requests.push(options);
      return {
        ok: true,
        async json() {
          return { return: true };
        },
      };
    },
  });

  await service.sendMobileOTP("+919876543210");

  assert.equal(
    values.get("mobile-otp:9876543210"),
    crypto.createHash("sha256").update("123456").digest("hex")
  );
  assert.match(requests[0].body, /Your OTP is 123456/);
  assert.equal(await service.verifyMobileOTP("+919876543210", "123456"), true);
  assert.equal(await service.verifyMobileOTP("+919876543210", "123456"), false);
});

test("failed Fast2SMS delivery removes the pending OTP", async () => {
  const values = new Map();
  const redis = {
    async set(key, value) {
      values.set(key, value);
    },
    async get(key) {
      return values.get(key) ?? null;
    },
    async del(key) {
      values.delete(key);
    },
  };
  const service = createMobileOtpService({
    redis,
    apiKey: "test-key",
    randomInt: () => 123456,
    fetchImpl: async () => ({
      ok: false,
      async json() {
        return { return: false, message: "Delivery failed" };
      },
    }),
  });

  await assert.rejects(
    service.sendMobileOTP("+919876543210"),
    /Delivery failed/
  );
  assert.equal(values.has("mobile-otp:9876543210"), false);
});
