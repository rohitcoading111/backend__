import { useDispatch, useSelector } from "react-redux";
import {
    addUserMessage,
    addAIChunk,
    startAIRequest,
    finishAIRequest,
    setAIError,
} from "../aiSclice/aiSlice.js";
import api from "../../../services/api";
import isCourseCreationRequest from "../utils/isCourseCreationRequest.js";

const useAIChat = () => {
    const dispatch = useDispatch();
    const user = useSelector((state) => state.auth.user);

    const { messages, loading, error } = useSelector(
        (state) => state.ai
    );

    const sendMessage = async (question, image = null) => {
        const prompt = question.trim();
        if ((!prompt && !image) || loading) return;

        try {
            const userMessage = prompt || "Please describe the attached image.";
            dispatch(addUserMessage(
                image ? `${userMessage}\n\n[Image attached: ${image.name}]` : userMessage
            ));
            dispatch(startAIRequest());

            if (isCourseCreationRequest(prompt)) {
                if (user?.role !== "INSTRUCTOR") {
                    dispatch(addAIChunk(
                        "Course creation is available to instructors only. No course was created."
                    ));
                    return;
                }

                if (!image) {
                    dispatch(addAIChunk(
                        "To create a course draft, attach its thumbnail and send the explicit course-creation request again."
                    ));
                    return;
                }

                const formData = new FormData();
                formData.append("question", prompt);
                formData.append("image", image);

                const response = await api.post("/ai/course-agent", formData);
                const course = response.data?.data?.course;

                if (!course?.title) {
                    throw new Error("Course creation succeeded without returning its title.");
                }

                dispatch(addAIChunk(
                    `Draft created: **${course.title}**. You can add its modules and lectures from your instructor dashboard.`
                ));
                return;
            }

            const formData = new FormData();
            formData.append("question", userMessage);
            if (image) {
                formData.append("image", image);
            }

            const response = await fetch(
                `${api.defaults.baseURL}/ai/chat`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            if (!response.ok) {
                const errorBody = await response.json().catch(() => null);
                throw new Error(
                    errorBody?.message || `AI request failed (${response.status})`
                );
            }

            if (!response.body) {
                throw new Error("Streaming is not supported");
            }

            // Read streaming response
            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                const chunk = decoder.decode(value, {
                    stream: true,
                });

                if (chunk) {
                    dispatch(addAIChunk(chunk));
                }
            }

            const remaining = decoder.decode();

            if (remaining) {
                dispatch(addAIChunk(remaining));
            }

        } catch (err) {
            console.error("AI Chat Error:", err);
            dispatch(setAIError(
                err.response?.data?.message ||
                err.message ||
                "AI response generation failed."
            ));
        } finally {
            dispatch(finishAIRequest());
        }
    };

    return {
        messages,
        loading,
        error,
        sendMessage,
    };
};

export default useAIChat;
 