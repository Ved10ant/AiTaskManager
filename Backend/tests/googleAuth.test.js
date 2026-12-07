import assert from "node:assert/strict";
import { test } from "node:test";
import User from "../models/User.js";
import { handleGoogleAuth } from "../controllers/googleAuthController.js";

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

test("returns 400 when credential is missing", async () => {
  const res = createMockRes();
  await handleGoogleAuth(
    { body: {} },
    res,
    { clientId: "test-client", jwtSecret: "test-secret" }
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Google credential is required");
});

test("returns 401 when Google email is not verified", async () => {
  const res = createMockRes();
  await handleGoogleAuth(
    { body: { credential: "valid-token" } },
    res,
    {
      clientId: "test-client",
      jwtSecret: "test-secret",
      verifyToken: async () => ({
        sub: "google-123",
        email: "user@example.com",
        email_verified: false,
      }),
    }
  );
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.message, "Google account email is not verified");
});

test("creates a new employee user with skills and sanitized response", async () => {
  const res = createMockRes();
  let createdDoc = null;

  const FakeUserModel = {
    findOne: async () => null,
    create: async (payload) => {
      createdDoc = {
        _id: "user-1",
        ...payload,
        password: "should-not-leak-if-present",
      };
      return createdDoc;
    },
  };

  await handleGoogleAuth(
    { body: { credential: "valid-token", skills: ["React", "React", " Node.js "] } },
    res,
    {
      clientId: "test-client",
      jwtSecret: "test-secret",
      verifyToken: async () => ({
        sub: "google-123",
        email: "Jane.Doe@Example.com",
        email_verified: true,
        name: "Jane Doe",
        picture: "https://example.com/avatar.png",
      }),
      UserModel: FakeUserModel,
    }
  );

  assert.equal(res.statusCode, 200);
  assert.ok(res.body.token);
  assert.equal(createdDoc.email, "jane.doe@example.com");
  assert.equal(createdDoc.role, "employee");
  assert.deepEqual(createdDoc.skills, ["React", "Node.js"]);
  assert.equal(res.body.user.password, undefined);
  assert.equal(res.body.user.email, "jane.doe@example.com");
});

test("links googleId to existing user without exposing password or overwriting role", async () => {
  const res = createMockRes();
  let saved = false;

  const existingUser = {
    _id: "admin-1",
    name: "Admin User",
    email: "admin@example.com",
    role: "admin",
    skills: ["React"],
    password: "hashed-password",
    avatar: "",
    googleId: undefined,
    save: async () => {
      saved = true;
    },
  };

  const FakeUserModel = {
    findOne: async () => existingUser,
    create: async () => {
      throw new Error("should not create");
    },
  };

  await handleGoogleAuth(
    { body: { credential: "valid-token" } },
    res,
    {
      clientId: "test-client",
      jwtSecret: "test-secret",
      verifyToken: async () => ({
        sub: "google-999",
        email: "admin@example.com",
        email_verified: true,
        name: "Admin User",
        picture: "https://example.com/admin.png",
      }),
      UserModel: FakeUserModel,
    }
  );

  assert.equal(res.statusCode, 200);
  assert.equal(saved, true);
  assert.equal(existingUser.googleId, "google-999");
  assert.equal(res.body.user.role, "admin");
  assert.equal(res.body.user.password, undefined);
});

test("User.matchPassword returns false instead of throwing for Google-only users without a password", async () => {
  const user = new User({
    name: "Google User",
    email: "google@example.com",
    googleId: "google-sub-1",
    role: "employee",
  });

  const matched = await user.matchPassword("SomePassword123");
  assert.equal(matched, false);
});
