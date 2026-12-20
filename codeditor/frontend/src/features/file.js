import { api } from "../utils/axios";

// 1. Create root folder
export const createRootFolder = async ({projectId,projectName}) => {
  try {
    const { data } = await api.post("/api/file/create-root-folder", {projectId,projectName});
    return data;
  } catch (error) {
    console.error("Error creating root folder:", error);
    return null;
  }
};

// 2. Create folder
export const createFolder = async ({projectId,name,parentId}) => {
  try {
    const { data } = await api.post("/api/file/create-folder", {projectId,name,parentId});
    return data;
  } catch (error) {
    console.error("Error creating folder:", error);
    return null;
  }
};

// 3. Create file
export const createFile = async ({projectId,name,parentId,content="",language="plaintext"}) => {
  try {
    const { data } = await api.post(`/api/file/create-file`, {projectId,name,parentId,content,language});
    return data;
  } catch (error) {
    console.error("Error creating file:", error);
    return null;
  }
};

// 4. Update file by ID
export const updateFile = async ({name,content,id}) => {
  try {
    const { data } = await api.post(`/api/file/update/${id}`, {name,content});
    return data;
  } catch (error) {
    console.error("Error updating file:", error);
    return null;
  }
};

// 5. Delete file/folder by ID
export const deleteFile = async (id) => {
  try {
    const { data } = await api.delete(`/api/file/${id}`);
    return data;
  } catch (error) {
    console.error("Error deleting file:", error);
    return null;
  }
};

// 6. Get file tree by Project ID
export const getTree = async (projectId) => {
  // 1. Agar projectId nahi hai toh API call mat karein
  if (!projectId) return [];

  try {
    const { data } = await api.get(`/api/file/tree/${projectId}`);
    // 2. Make sure hamesha array return ho
    return Array.isArray(data) ? data : data?.tree || [];
  } catch (error) {
    console.error("Error fetching file tree:", error);
    return []; // ✅ 'null' ki jagah empty array '[]' return karein
  }
};


// 7. Get single file by ID
export const getFile = async (id) => {
  try {
    const { data } = await api.get(`/api/file/${id}`);
    return data;
  } catch (error) {
    console.error("Error fetching file:", error);
    return null;
  }
};
