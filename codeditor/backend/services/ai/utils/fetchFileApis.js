import axios from "axios";
import config from "../config/config.js";

const FILE_URL = config.FILE_SERVICE_URL;

export const createFolder = async ({ projectId, parentId, name, userId }) => {
  try {
    const { data } = await axios.post(
      `${FILE_URL}/create-folder`,
      { projectId, parentId, name },
      {
        headers: {
          "x-user-id": String(userId),
        },
      }
    );
    return data;
  } catch (error) {
    console.log(error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

export const createFile = async ({
  projectId,
  name,
  parentId,
  content = "",
  language = "plaintext",
  userId,
}) => {
  try {
    const { data } = await axios.post(
      `${FILE_URL}/create-file`,
      { projectId, name, parentId, content, language },
      {
        headers: {
          "x-user-id": String(userId),
        },
      }
    );
    return data;
  } catch (error) {
    console.log(error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

export const updateFile = async ({ name, content = "", userId, id }) => {
  try {
    const { data } = await axios.post(
      `${FILE_URL}/update/${id}`,
      { name, content },
      {
        headers: {
          "x-user-id": String(userId),
        },
      }
    );
    return data;
  } catch (error) {
    console.log(error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

export const deleteFile = async ({ userId, id }) => {
  try {
    const { data } = await axios.delete(`${FILE_URL}/${id}`, {
      headers: {
        "x-user-id": String(userId),
      },
    });
    return data;
  } catch (error) {
    console.log(error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

export const getTree = async ({ userId, projectId }) => {
  try {
    const { data } = await axios.get(`${FILE_URL}/tree/${projectId}`, {
      headers: {
        "x-user-id": String(userId),
      },
    });
    return data;
  } catch (error) {
    console.log(error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

export const getFile = async ({ userId, id }) => {
  try {
    const { data } = await axios.get(`${FILE_URL}/${id}`, {
      headers: {
        "x-user-id": String(userId),
      },
    });
    return data;
  } catch (error) {
    console.log(error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};
