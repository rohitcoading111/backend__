import mongoose from "mongoose";
import connectDb from "../config/db.js";
import InterviewCategory from "../models/interviewCategory.model.js";
import InterviewQuestion from "../models/interviewQuestion.model.js";
import expressQuestions from "../seeds/expressQuestions.js";
import nodeQuestions from "../seeds/nodeQuestions.js";
import reactQuestions from "../seeds/reactQuestions.js";
import reduxToolkitQuestions from "../seeds/reduxToolkitQuestions.js";
import tailwindQuestions from "../seeds/tailwindQuestions.js";

const interviewTopics = [
  {
    name: "React.js",
    slug: "react-js",
    description: "React components, Hooks, rendering, and application patterns.",
    icon: "react",
    questions: reactQuestions,
  },
  {
    name: "Tailwind CSS",
    slug: "tailwind-css",
    description: "Tailwind utilities, responsive layouts, accessibility, and theming.",
    icon: "tailwind",
    questions: tailwindQuestions,
  },
  {
    name: "Node.js",
    slug: "node-js",
    description: "Node.js runtime, asynchronous I/O, modules, and operations.",
    icon: "node",
    questions: nodeQuestions,
  },
  {
    name: "Express.js",
    slug: "express-js",
    description: "Express routing, middleware, APIs, and server reliability.",
    icon: "express",
    questions: expressQuestions,
  },
  {
    name: "Redux Toolkit",
    slug: "redux-toolkit",
    description: "Redux Toolkit state management, async logic, and RTK Query.",
    icon: "redux",
    questions: reduxToolkitQuestions,
  },
];

const validDifficulties = new Set(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);

const validateSeedData = () => {
  const allTitles = new Set();

  for (const topic of interviewTopics) {
    if (topic.questions.length !== 50) {
      throw new Error(
        `${topic.name} must contain exactly 50 questions; found ${topic.questions.length}`
      );
    }

    for (const question of topic.questions) {
      const normalizedTitle = question.title.trim().toLowerCase();

      if (allTitles.has(normalizedTitle)) {
        throw new Error(`Duplicate interview question title: ${question.title}`);
      }

      if (
        !question.title.trim() ||
        !question.answer.trim() ||
        !validDifficulties.has(question.difficulty) ||
        !Array.isArray(question.tags) ||
        question.tags.length === 0
      ) {
        throw new Error(`Invalid interview question data: ${question.title}`);
      }

      allTitles.add(normalizedTitle);
    }
  }
};

const seedInterviewQuestions = async () => {
  let connected = false;

  try {
    validateSeedData();
    await connectDb();
    connected = true;

    let insertedCount = 0;

    for (const [topicIndex, topic] of interviewTopics.entries()) {
      let category = await InterviewCategory.findOne({ slug: topic.slug });

      if (!category) {
        category = await InterviewCategory.create({
          name: topic.name,
          slug: topic.slug,
          description: topic.description,
          icon: topic.icon,
          order: topicIndex + 1,
        });
      }

      const existingQuestions = await InterviewQuestion.find({
        categoryId: category._id,
      })
        .select("seedKey title")
        .lean();
      const existingSeedKeys = new Set(
        existingQuestions.map((question) => question.seedKey).filter(Boolean)
      );
      const existingTitles = new Set(
        existingQuestions.map((question) => question.title.trim().toLowerCase())
      );

      for (const [questionIndex, question] of topic.questions.entries()) {
        const seedKey = `${topic.slug}-${String(questionIndex + 1).padStart(3, "0")}`;
        const normalizedTitle = question.title.trim().toLowerCase();

        if (
          existingSeedKeys.has(seedKey) ||
          existingTitles.has(normalizedTitle)
        ) {
          continue;
        }

        await InterviewQuestion.create({
          ...question,
          categoryId: category._id,
          order: questionIndex + 1,
          source: "SYSTEM",
          seedKey,
        });

        existingSeedKeys.add(seedKey);
        existingTitles.add(normalizedTitle);
        insertedCount += 1;
      }
    }

    console.log(`Interview questions seeded successfully (${insertedCount} added)`);
  } catch (error) {
    console.error("Error seeding interview questions:", error);
    process.exitCode = 1;
  } finally {
    if (connected) {
      await mongoose.disconnect();
    }
  }
};

seedInterviewQuestions();
