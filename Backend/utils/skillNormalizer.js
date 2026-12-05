
const SKILL_ALIASES = {
    // JavaScript
    "js": "javascript",
    "javascript": "javascript",
    "ecmascript": "javascript",

    // TypeScript
    "ts": "typescript",
    "typescript": "typescript",
    "tsc": "typescript",

    // React
    "react": "react",
    "react.js": "react",
    "reactjs": "react",

    // Node.js
    "node": "node.js",
    "nodejs": "node.js",
    "node.js": "node.js",

    // Express
    "express": "express.js",
    "expressjs": "express.js",
    "express.js": "express.js",

    // MongoDB
    "mongo": "mongodb",
    "mongodb": "mongodb",

    // HTML
    "html": "html",
    "html5": "html",

    // CSS
    "css": "css",
    "css3": "css",

    // Python
    "python": "python",
    "py": "python",

    // Java
    "java": "java",

    // Other technologies
    "tailwind": "tailwind css",
    "tailwindcss": "tailwind css",
    "tailwind css": "tailwind css",

    "next": "next.js",
    "nextjs": "next.js",
    "next.js": "next.js",

    "postgres": "postgresql",
    "postgresql": "postgresql",

    "aws": "amazon web services",
    "amazon web services": "amazon web services",

    "git": "git",
    "github": "github",

    "mern": "mern stack",
    "mern stack": "mern stack",

    "frontend development": "frontend",
    "front-end": "frontend",
    "frontend": "frontend",

    "backend development": "backend",
    "back-end": "backend",
    "backend": "backend",

    "ui/ux": "ui/ux design",
    "ui ux": "ui/ux design",
    "ui/ux design": "ui/ux design",

    "docker": "docker",
    "aws lambda": "aws lambda",
    "lambda": "aws lambda",
    "serverless": "serverless",
    "serverless framework": "serverless",
    "aws": "amazon web services",
    "cloud computing": "cloud computing",
    "cloud": "cloud computing",
    "gcp": "google cloud platform",
    "google cloud": "google cloud platform",
    "azure": "microsoft azure",
    "microsoft azure": "microsoft azure",
    "kubernetes": "kubernetes",
    "ci/cd": "ci/cd",
    "devops": "devops"
};

export const normalizeSkill = (skill) => {
    if (typeof skill !== "string" || !skill.trim()) {
        return "";
    }

    const normalized = skill
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

    return SKILL_ALIASES[normalized] || normalized;
};

/**
 * Normalize multiple skills and remove duplicates.
 * Example: ["React.js", "react", "JS"]
 * Result: ["react", "javascript"]
 */
export const normalizeSkills = (skills = []) => {
    if (!Array.isArray(skills)) {

        return [];
    }
    return [
        ...new Set(
            skills
                .map(normalizeSkill)
                .filter(Boolean)
        )
    ];
};

/**
 * Check whether two skills match after normalization.
 */
export const isSkillMatch = (requiredSkill, employeeSkill) => {
    const required = normalizeSkill(requiredSkill);
    const employee = normalizeSkill(employeeSkill);

    return required !== "" && required === employee;
};

/**
 * Calculate skill match percentage.
 */
export const calculateSkillMatch = (
    requiredSkills = [],
    employeeSkills = []
) => {
    const required = normalizeSkills(requiredSkills);
    const employee = normalizeSkills(employeeSkills);

    if (required.length === 0) {
        return {
            matchedSkills: [],
            missingSkills: [],
            matchPercentage: 0
        };
    }

    const matchedSkills = required.filter(skill =>
        employee.includes(skill)
    );

    const missingSkills = required.filter(skill =>
        !employee.includes(skill)
    );

    const matchPercentage =
        (matchedSkills.length / required.length) * 100;

    return {
        matchedSkills,
        missingSkills,
        matchPercentage: Number(matchPercentage.toFixed(2))
    };
};

export default {
    normalizeSkill,
    normalizeSkills,
    isSkillMatch,
    calculateSkillMatch
};
