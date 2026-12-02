import {
  createInterviewQuestion,
  createInterviewCategory,
  deleteInterviewQuestion,
  getActiveInterviewCategories,
  getAllInterviewQuestions,
  getSingleQuestion,
} from "../services/interviewQuestion.service.js";
import {  markQuestionCompleted,  getMyInterviewProgress,} from "../services/interviewProgress.service.js";

export const getInterviewCategoriesController = async (req, res) => {
  try {
    const categories = await getActiveInterviewCategories();

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Interview Category Fetch Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load interview categories.",
    });
  }
};

export const createInterviewQuestionController = async (req, res) => {
  try {
    const question = await createInterviewQuestion(
      req.body,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: "Interview question created successfully",
      question,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const createInterviewCategoryController = async (req, res) => {
  try {
    const category = await createInterviewCategory(req.body);

    return res.status(201).json({
      success: true,
      message: "Interview category created successfully",
      category,
    });
  } catch (error) {
    if (error.message === "Category already exists" || error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An interview category with that name or slug already exists.",
      });
    }

    console.error("Interview Category Creation Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create interview category.",
    });
  }
};


export const deleteInterviewQuestionController = async (req, res) => {
  try {
    const result = await deleteInterviewQuestion(
      req.params.questionId
    );

    return res.status(200).json({
      success: true,
      message: result.message,
      questionId: result.questionId,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


export const getAllInterviewQuestionsController = async (req, res) => {
  try {
    const result = await getAllInterviewQuestions({
      categoryId: req.query.categoryId,
      difficulty: req.query.difficulty,
      search: req.query.search,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const getSingleQuestionController = async (req, res) => {
  try {
    const result = await getSingleQuestion(req.params.questionId);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};


export const markQuestionCompletedController = async (req, res) => {
  try {
    const progress = await markQuestionCompleted(
      req.user.id,
      req.params.questionId
    );

    return res.status(200).json({
      success: true,
      message: "Question marked as completed",
      progress,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMyInterviewProgressController = async (req, res) => {
  try {
    const progress = await getMyInterviewProgress(req.user.id);

    return res.status(200).json({
      success: true,
      progress,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};