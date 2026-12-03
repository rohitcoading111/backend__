import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { createCourse } from "../../course.services.js";

// 1. Form/Schema jo AI ko batayega ki kya data chahiye
const courseSchema = z.object({
  title: z.string().min(3).max(150).describe("The title of the course"),
  description: z.string().min(10).max(2000).describe("Detailed description"),
  price: z.number().min(0).describe("Course price in INR (0 if not mentioned)"),
  category: z.string().min(2).max(50).describe("Course category"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).describe("Difficulty level"),
});

// 2. Simple Tool Function
export const buildCreateCourseTool = ({ instructorId, organizationId, file }) => {
  return tool(
    async (courseData) => {
      // Seedha DB mein save karo aur course object return kar do
      const course = await createCourse({
        courseData,
        instructorId,
        organizationId,
        file,
      });

      return course;
    },
    {
      name: "create_course",
      description: "Create one LearnHub course draft from the instructor's request.",
      schema: courseSchema,
    }
  );
};
