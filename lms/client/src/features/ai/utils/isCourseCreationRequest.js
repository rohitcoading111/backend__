const creationRequestPatterns = [
    /\b(?:please\s+)?(?:create|make|build|generate)\s+(?:(?:me|us)\s+)?(?:(?:a|an|new)\s+)?course\b/i,
    /\bcourse\b.{0,40}\b(?:create|make|build|generate|bana|bna)(?:\s*(?:do|de|o))?\b/i,
    /\b(?:bana|bna)(?:\s*(?:do|de|o))?\b.{0,40}\bcourse\b/i,
];

const informationalRequestPatterns = [
    /^\s*(?:how|why|where|when|which|explain)\b/i,
    /^\s*what\s+(?:is|are|does)\b/i,
    /^\s*(?:kaise|kyun)\b/i,
];

const negatedRequestPatterns = [
    /\b(?:don't|do not|never|shouldn't|should not)\s+(?:please\s+)?(?:create|make|build|generate)\b/i,
    /\bcourse\b.{0,30}\b(?:mat|nahi|nahin)\b.{0,20}\b(?:bana|bna|create|make|generate)\b/i,
];

const isCourseCreationRequest = (prompt) => {
    if (typeof prompt !== "string" || !prompt.trim()) {
        return false;
    }

    if (
        informationalRequestPatterns.some((pattern) => pattern.test(prompt)) ||
        negatedRequestPatterns.some((pattern) => pattern.test(prompt))
    ) {
        return false;
    }

    return creationRequestPatterns.some((pattern) => pattern.test(prompt));
};

export default isCourseCreationRequest;
