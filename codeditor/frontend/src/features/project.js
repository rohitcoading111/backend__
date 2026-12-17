import { api } from "../utils/axios";

export const createProject = async ({ name, description }) => {
  try {
    const { data } = await api.post("/api/project/", { name, description });
    return data;
  } catch (error) {
    console.error("Error creating project:", error);
    return null;
  }
};

// 2. Get all projects
export const getProjects = async () => {
  try {
    const { data } = await api.get("/api/project/");
    return data;
  } catch (error) {
    console.error("Error fetching projects:", error);
    return null;
  }
};

// 3. Get starred projects
export const getStarredProjects = async () => {
  try {
    const { data } = await api.get("/api/project/starred");
    return data;
  } catch (error) {
    console.error("Error fetching starred projects:", error);
    return null;
  }
};

// 4. Get single project by ID
export const getProjectById = async (id) => {
  try {
    const { data } = await api.get(`/api/project/${id}`);
    return data;
  } catch (error) {
    console.error("Error fetching project by ID:", error);
    return null;
  }
};

// 5. Toggle star status of a project
export const toggleStarProject = async (id) => {
  try {
    const { data } = await api.patch(`/api/project/${id}`);
    return data;
  } catch (error) {
    console.error("Error toggling star:", error);
    return null;
  }
};

// 6. Delete a project
export const deleteProject = async (id) => {
  try {
    const { data } = await api.delete(`/api/project/${id}`);
    return data;
  } catch (error) {
    console.error("Error deleting project:", error);
    return null;
  }
};
