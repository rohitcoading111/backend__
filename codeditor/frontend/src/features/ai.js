import { api } from "../utils/axios";


export const chat = async ({projectId,history=[]}) => {
  try {
    const { data } = await api.post("/api/ai/chat", {projectId,history});
    return data;
  } catch (error) {
    console.log(error);
    return null;
  }
};