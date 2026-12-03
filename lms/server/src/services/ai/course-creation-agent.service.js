import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import llm from "./llm.service.js";
import { buildCreateCourseTool } from "./tools/create-course.tool.js";
import { isExplicitCourseCreationRequest } from "./tools/course-creation-intent.js";

const systemPrompt = `
You are LearnHub's course-creation assistant.
Call 'create_course' once using the user's prompt.
Generate a clear title, detailed description, suitable category, level, and price in INR (use 0 if not specified).
`;

export const createCourseWithAgent = async ({
  prompt,
  instructorId,
  organizationId,
  thumbnail,
}) => {
  // 1. Basic Checks
  if (!isExplicitCourseCreationRequest(prompt)) {
    throw new Error("An explicit course creation request is required.");
  }
  if (!instructorId || !thumbnail) {
    throw new Error("Instructor ID and course thumbnail are required.");
  }

  // 2. Tool ready karo
  const courseTool = buildCreateCourseTool({
    instructorId,
    organizationId,
    file: thumbnail,
  });

  // 3. AI se course ka data (title, desc, price, etc.) nikalwao
  const response = await llm
    .bindTools([courseTool], { tool_choice: "required" })
    .invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(prompt),
    ]);

  const toolCall = response.tool_calls?.[0];
  if (!toolCall) {
    throw new Error("AI failed to generate course details.");
  }

  // 4. Tool chalao aur seedha created course return kar do!
  const createdCourse = await courseTool.invoke(toolCall.args);
  return createdCourse;
};
