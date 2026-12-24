import axios from "axios"
import config from "../config/config.js"
const FILE_URL = config.FILE_SERVICE_URL

export const createFolder = async ({projectId,parentId,name,userId}) => {
    try {
        const {data} = await axios.post(`${FILE_URL}/create-folder`,
            {projectId,parentId,name},
            {headers:{
                "x-user-id":"String"(userId)
            }}
        )
        return data;
    } catch (error) {
        console.log(error)
        throw new Error(error)
    }
}