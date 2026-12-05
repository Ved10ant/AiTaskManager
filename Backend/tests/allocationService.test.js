import assert from "node:assert/strict";
import { after, test } from "node:test";
import User from "../models/User.js";
import Task from "../models/Task.js";
import { findBestCandidate } from "../services/allocationService.js";

const originalGeminiKey = process.env.GEMINI_API_KEY;
delete process.env.GEMINI_API_KEY;
after(() => {
  if (originalGeminiKey !== undefined) {
    process.env.GEMINI_API_KEY = originalGeminiKey;
  }
});

const recommend = async (users, activeTasks, overrides = {}) => {
  const originalUserFind = User.find;
  const originalTaskFind = Task.find;
  User.find = () => ({ select: async () => users });
  Task.find = () => ({
    select: () => ({ lean: async () => activeTasks }),
  });

  try {
    return await findBestCandidate({
      _id: "target-task",
      title: "Build a user interface",
      description: "Build a React user interface",
      requiredSkills: ["React"],
      difficulty: "Medium",
      estimatedHours: 4,
      save: async () => {},
      ...overrides,
    });
  } finally {
    User.find = originalUserFind;
    Task.find = originalTaskFind;
  }
};

test("does not recommend unavailable employees or employees without matching skills", async () => {
  const result = await recommend([
    {
      _id: "unavailable",
      name: "Unavailable",
      availabilityStatus: "busy",
      skills: ["React"],
      performanceScore: 100,
    },
    {
      _id: "unskilled",
      name: "Unskilled",
      availabilityStatus: "available",
      skills: [],
      performanceScore: 100,
    },
    {
      _id: "eligible",
      name: "Eligible",
      availabilityStatus: "available",
      skills: ["React"],
      performanceScore: 50,
    },
  ], []);

  assert.equal(result.candidate.name, "Eligible");
});

test("returns no candidate when no required skills can be identified", async () => {
  const result = await recommend([
    {
      _id: "employee",
      name: "Employee",
      availabilityStatus: "available",
      skills: ["React"],
      performanceScore: 100,
    },
  ], [], { requiredSkills: [] });

  assert.equal(result.candidate, null);
  assert.equal(result.score, 0);
});

test("prefers lower estimated active-task hours over equal task counts", async () => {
  const result = await recommend([
    {
      _id: "a",
      name: "A",
      availabilityStatus: "available",
      skills: ["React"],
      performanceScore: 50,
    },
    {
      _id: "b",
      name: "B",
      availabilityStatus: "available",
      skills: ["React"],
      performanceScore: 50,
    },
  ], [
    ...Array.from({ length: 3 }, () => ({
      assignedTo: "a",
      estimatedHours: 2,
      difficulty: "Easy",
    })),
    ...Array.from({ length: 3 }, () => ({
      assignedTo: "b",
      estimatedHours: 8,
      difficulty: "Hard",
    })),
  ]);

  assert.equal(result.candidate.name, "A");
});
