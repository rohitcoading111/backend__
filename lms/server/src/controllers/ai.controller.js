import { streamAIResponse } from "../services/ai/tools/ai.service.js";
import { createCourseWithAgent } from "../services/ai/course-creation-agent.service.js";
import { isExplicitCourseCreationRequest } from "../services/ai/tools/course-creation-intent.js";

export const streamAIController = async (req, res) => {
  try {
    // 1. Get question from frontend
    const { question } = req.body ?? {};
    const normalizedQuestion =
      typeof question === "string" ? question.trim() : "";

    // 2. Validate question
    if (!normalizedQuestion && !req.file) {
      return res.status(400).json({
        success: false,
        message: "Please provide a question or attach an image.",
      });
    }

    // 3. Set streaming response headers
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("X-Accel-Buffering", "no");

    // 4. Generate and send AI response chunks
    for await (const chunk of streamAIResponse(
      normalizedQuestion || "Please describe the attached image.",
      { image: req.file ?? null }
    )) {
      res.write(chunk);
    }
    // 5. End response
    res.end();
  } catch (error) {
    console.error("AI Controller Error:", error);

    if (res.headersSent) {
      return res.end();
    }

    return res.status(500).json({
      success: false,
      message: "AI response generation failed.",
    });
  }
};

export const createCourseAgentController = async (req, res) => {
  const prompt = req.body?.question;

  if (
    typeof prompt !== "string" ||
    !prompt.trim() ||
    prompt.trim().length > 2000
  ) {
    return res.status(400).json({
      success: false,
      message: "Course prompt must be between 1 and 2000 characters.",
    });
  }

  if (!isExplicitCourseCreationRequest(prompt)) {
    return res.status(400).json({
      success: false,
      message: "A clear request to create a course is required.",
    });
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Attach a course thumbnail to create the draft.",
    });
  }

  try {
    const course = await createCourseWithAgent({
      prompt: prompt.trim(),
      instructorId: req.user.id,
      organizationId: req.organizationId ?? null,
      thumbnail: req.file,
    });

    return res.status(201).json({
      success: true,
      message: "Course draft created successfully.",
      data: { course },
    });
  } catch (error) {
    console.error("Course Creation Agent Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Course creation failed.",
    });
  }
};
