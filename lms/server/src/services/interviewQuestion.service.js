import InterviewCategory from "../models/interviewCategory.model.js";
import InterviewQuestion from "../models/interviewQuestion.model.js";

export const getActiveInterviewCategories = async () =>
  InterviewCategory.find({ isActive: true })
    .select("name slug order")
    .sort({ order: 1, name: 1 })
    .lean();

export const createInterviewQuestion = async (data, adminId) => {
  const { categoryId, title, answer, difficulty, tags, order } = data;

  // 1. Check whether category exists
  const category = await InterviewCategory.findById(categoryId);

  if (!category) {
    throw new Error("Interview category not found");
  }

  // 2. Check whether category is active
  if (!category.isActive) {
    throw new Error("Cannot add question to inactive category");
  }

  // 3. Create question
  const question = await InterviewQuestion.create({
    categoryId,
    title,
    answer,
    difficulty,
    tags,
    order,
    source: "ADMIN",
    createdBy: adminId,
  });

  // 4. Return created question
  return question;
};

export const deleteInterviewQuestion = async (questionId) => {
  // 1. Find the specific question
  const question = await InterviewQuestion.findById(questionId);

  if (!question) {
    throw new Error("Interview question not found");
  }

  // 2. Delete only this question
  await InterviewQuestion.deleteOne({ _id: questionId });

  // 3. Return confirmation data
  return {
    questionId: question._id,
    message: "Interview question deleted successfully",
  };
};

export const getAllInterviewQuestions = async ({
  categoryId,
  difficulty,
  search,
  page = 1,
  limit = 10,
} = {}) => {
  // 1. Build filter query
  const filter = {};

  if (categoryId) {
    filter.categoryId = categoryId;
  }

  if (difficulty) {
    filter.difficulty = difficulty;
  }

  if (search) {
    filter.title = { $regex: search, $options: "i" };
  }

  // 2. Pagination
  const skip = (page - 1) * limit;

  // 3. Fetch questions and total count
  const [questions, totalQuestions] = await Promise.all([
    InterviewQuestion.find(filter)
      .populate("categoryId", "name slug")
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),

    InterviewQuestion.countDocuments(filter),
  ]);

  // 4. Return data
  return {
    questions,
    pagination: {
      currentPage: page,
      limit,
      totalQuestions,
      totalPages: Math.ceil(totalQuestions / limit),
    },
  };
};

export const createInterviewCategory = async (data) => {
  const name = data.name.trim();
  const slug = data.slug.trim().toLowerCase();
  const { description = "" } = data;

  // Check duplicate category
  const existingCategory = await InterviewCategory.findOne({
    $or: [{ name }, { slug }],
  });

  if (existingCategory) {
    throw new Error("Category already exists");
  }

  let order = data.order;
  if (order === undefined || order === null) {
    const lastCategory = await InterviewCategory.findOne()
      .sort({ order: -1 })
      .select("order")
      .lean();
    order = (lastCategory?.order ?? 0) + 1;
  }

  // Create category
  const category = await InterviewCategory.create({
    name,
    slug,
    order,
    description,
    isActive: true,
  });

  return category;
};

export const getSingleQuestion = async (questionId) => {
  const question = await InterviewQuestion.findById(questionId).populate(
    "categoryId",
    "name slug",
  );
  if (!question) {
    throw new Error("Interview question not found");
  }
  return {
    question,
  };
};
