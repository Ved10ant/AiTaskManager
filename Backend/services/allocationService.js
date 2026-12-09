import { analyzeTaskWithAI } from "./aiService.js";
import User from "../models/User.js";
import Task from "../models/Task.js";
import {
  calculateSkillMatch,
  normalizeSkills,
} from "../utils/skillNormalizer.js";

const MAX_WORKLOAD_HOURS = 40;
const ACTIVE_TASK_STATUSES = ["pending", "in-progress"];
const DIFFICULTY_HOURS = {
  Easy: 2,
  Medium: 4,
  Hard: 8,
};

const getDifficulty = (difficulty) => {
  const normalized = String(difficulty || "").toLowerCase();
  if (normalized === "easy") return "Easy";
  if (normalized === "hard") return "Hard";
  return "Medium";
};

const getWorkloadHoursByUser = async (activeTasks) => {
  const workloadHoursByUser = new Map();

  for (const activeTask of activeTasks) {
    let difficulty = getDifficulty(activeTask.difficulty);
    let hours = Number(activeTask.estimatedHours);

    if ((!Number.isFinite(hours) || hours <= 0) && process.env.GEMINI_API_KEY) {
      try {
        const analysis = await analyzeTaskWithAI(
          activeTask.title,
          activeTask.description
        );
        difficulty = getDifficulty(analysis?.difficulty || difficulty);
        const analyzedHours = Number(analysis?.estimatedHours);
        hours =
          Number.isFinite(analyzedHours) && analyzedHours > 0
            ? analyzedHours
            : DIFFICULTY_HOURS[difficulty];

        await Task.updateOne(
          { _id: activeTask._id },
          { $set: { difficulty, estimatedHours: hours } }
        );
      } catch (error) {
        console.error(
          `Could not estimate active task ${activeTask._id}:`,
          error.message
        );
      }
    }

    if (!Number.isFinite(hours) || hours <= 0) {
      hours = DIFFICULTY_HOURS[difficulty];
    }

    const userId = String(activeTask.assignedTo);
    workloadHoursByUser.set(
      userId,
      (workloadHoursByUser.get(userId) || 0) + hours
    );
  }

  return workloadHoursByUser;
};

export const findBestCandidate = async (task) => {
  try {
    console.log(`Starting AI analysis for task: ${task.title}`);

    let aiData;
    try {
      aiData = await analyzeTaskWithAI(task.title, task.description);
    } catch (aiError) {
      console.error("Gemini AI Analysis Error:", aiError.message);
      aiData = {};
    }

    const manualSkills = normalizeSkills(task.requiredSkills);
    const requiredSkills = normalizeSkills(aiData?.requiredSkills);
    const skillsForMatching = manualSkills.length > 0 ? manualSkills : requiredSkills;
    const difficulty = getDifficulty(aiData?.difficulty || task.difficulty);
    const aiEstimatedHours = Number(aiData?.estimatedHours);
    const estimatedHours =
      Number.isFinite(aiEstimatedHours) && aiEstimatedHours > 0
        ? aiEstimatedHours
        : DIFFICULTY_HOURS[difficulty];

    const aiInsights = {
      requiredSkills: skillsForMatching,
      difficulty,
      estimatedHours,
    };

    const taskChanged =
      JSON.stringify(normalizeSkills(task.requiredSkills)) !==
      JSON.stringify(skillsForMatching) ||
      task.difficulty !== difficulty ||
      Number(task.estimatedHours) !== estimatedHours;

    if (taskChanged) {
      task.requiredSkills = skillsForMatching;
      task.difficulty = difficulty;
      task.estimatedHours = estimatedHours;
      await task.save();
    }

    if (skillsForMatching.length === 0) {
      console.warn("No allocation candidates: task has no required skills after normalization.");
      return { candidate: null, score: 0, aiInsights };
    }

    const users = await User.find({ role: "employee" })
      .select("name email skills availabilityStatus performanceScore currentWorkload");

    if (users.length === 0) {
      console.warn("No allocation candidates: no employee accounts were found.");
      return { candidate: null, score: 0, aiInsights };
    }

    const skillMatchedUsers = users.filter((user) => {
      const { matchPercentage } = calculateSkillMatch(
        skillsForMatching,
        user.skills
      );
      return matchPercentage > 0;
    });
    const availableUsers = users.filter(
      (user) => user.availabilityStatus === "available"
    );
    const eligibleUsers = availableUsers.filter((user) =>
      skillMatchedUsers.includes(user)
    );

    if (eligibleUsers.length === 0) {
      console.warn(
        "No allocation candidates matched. " +
        `Required skills: [${skillsForMatching.join(", ")}]; ` +
        `employees: ${users.length}; available: ${availableUsers.length}; ` +
        `skill matches: ${skillMatchedUsers.length}.`
      );
      return { candidate: null, score: 0, aiInsights };
    }

    const userIds = eligibleUsers.map((user) => user._id);
    const activeTasks = await Task.find({
      assignedTo: { $in: userIds },
      status: { $in: ACTIVE_TASK_STATUSES },
      isDeleted: { $ne: true },
      _id: { $ne: task._id },
    })
      .select("assignedTo estimatedHours difficulty title description")
      .lean();

    const workloadHoursByUser = await getWorkloadHoursByUser(activeTasks);

    let bestUser = null;
    let bestScore = -1;
    let candidates = [];

    for (const user of eligibleUsers) {
      const { matchPercentage } = calculateSkillMatch(
        skillsForMatching,
        user.skills
      );
      const skillMatch = matchPercentage / 100;
      const rawPerformanceScore = Number(user.performanceScore);
      const performanceScore = Math.min(
        100,
        Math.max(
          0,
          Number.isFinite(rawPerformanceScore) ? rawPerformanceScore : 50
        )
      );
      const existingWorkloadHours =
        workloadHoursByUser.get(String(user._id)) || 0;

      const projectedWorkloadHours = existingWorkloadHours + estimatedHours;

      const workloadFactor = Math.max(
        0,
        1 - projectedWorkloadHours / MAX_WORKLOAD_HOURS
      );
      const score =
        skillMatch * 0.6 +
        (performanceScore / 100) * 0.2 +
        workloadFactor * 0.2;

      console.log(
        `- Candidate ${user.name}: SkillMatch=${skillMatch.toFixed(2)}, ` +
        `ProjectedWorkload=${projectedWorkloadHours}h, Score=${score.toFixed(2)}`
      );

      const candidateData =
        typeof user.toObject === "function" ? user.toObject() : user;
      candidates.push({
        ...candidateData,
        score: Number((score * 100).toFixed(2)),
        projectedWorkloadHours,
        workloadhours: existingWorkloadHours,
        skillMatch: skillMatch,
      });
      candidates.sort((a, b) => b.score - a.score);
    }

    if (candidates.length === 0) {
      return { candidate: null,candidates : [], score: 0, aiInsights };
    }
    return {
      candidate: candidates[0] || null,
      candidates,
      score: candidates[0]?.score / 100 || 0,
      aiInsights,
    };

  } catch (globalError) {
    console.error("Global error in findBestCandidate service:", globalError.message);
    throw globalError;
  }
};
