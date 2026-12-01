import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { createCourse } from "../../course.services.js";

export const createCourseSchema = {
  title: z
    .string()
    .min(3)
    .max(150)
    .describe("The title of the course"),

  description: z
    .string()
    .min(10)
    .max(2000)
    .describe("A detailed description of the course"),

  price: z
    .number()
    .min(0)
    .describe("The course price in INR"),

  category: z
    .string()
    .min(2)
    .max(50)
    .describe("The course category"),

  level: z
    .enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"])
    .describe("The course difficulty level"),
};

export const createCourseInputSchema = z.object(createCourseSchema);

export const createCourseTool = ({
  instructorId,
  organizationId,
  file,
  onCourseCreated,
}) =>
  tool(
    async (courseData) => {
      const course = await createCourse({
        courseData,
        instructorId,
        organizationId,
        file,
      });

      onCourseCreated?.(course);

      return JSON.stringify({
        id: course._id.toString(),
        title: course.title,
        status: course.status,
      });
    },
    {
      name: "create_course",
      description:
        "Create one LearnHub course draft from the instructor's explicit request.",
      schema: createCourseInputSchema,
    },
  );