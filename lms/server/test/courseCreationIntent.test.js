import test from "node:test";
import assert from "node:assert/strict";
import { isExplicitCourseCreationRequest } from "../src/services/ai/tools/course-creation-intent.js";

test("recognizes explicit English and Hinglish course creation commands", () => {
  assert.equal(isExplicitCourseCreationRequest("Create a course about React"), true);
  assert.equal(isExplicitCourseCreationRequest("course bana do for beginners"), true);
  assert.equal(isExplicitCourseCreationRequest("Mere liye course create kr de"), true);
});

test("does not treat questions or negative requests as creation commands", () => {
  assert.equal(isExplicitCourseCreationRequest("How do I create a course?"), false);
  assert.equal(isExplicitCourseCreationRequest("What is course creation?"), false);
  assert.equal(isExplicitCourseCreationRequest("Don't create a course"), false);
  assert.equal(isExplicitCourseCreationRequest("course mat banana"), false);
  assert.equal(isExplicitCourseCreationRequest("Create a class"), false);
  assert.equal(isExplicitCourseCreationRequest(""), false);
});
