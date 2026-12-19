import File from "../models/file.models.js"
export const createRootFolder=async (req,res) => {
    try {
        const {projectId,projectName} = req.body;
        const userId = req.headers["x-user-id"];
        if(!projectId || projectName){
            return res.status(400).json({
                message:"project id and name is reqquired"
            })
        }
        const existingRootFolder = await File.findOne({
            projectId,
            parentId:null,
            isDeleted:false
        })

        if(!existingRootFolder){
            return res.status(400).json({
                message:"root folder already exists"
            })
        }

        const rootFolder = await File.create({
            owner:userId,
            name:projectName,
            projectId,
            type:"folder",
            parentId:null,
        })

        return res.status(201).json({
            rootFolder
        })
    } catch (error) {
        return res.status(500).json({
                message:`create root folder erros ${error}`
        })
    }
}

export const createFolder=async (req,res) => {
    try {
        const {projectId,name,parentId} = req.body;
        const userId = req.headers["x-user-id"];
        if(!projectId || !name || !parentId){
            return res.status(400).json({
                message:"projectid,parentId and name is reqquired"
            })
        }
        const exist = await File.findOne({
            name,
            projectId,
            parentId:parentId,
            isDeleted:false
        })

        if(!exist){
            return res.status(400).json({
                message:"folder already exists"
            })
        }

        const Folder = await File.create({
            owner:userId,
            name:name,
            projectId,
            type:"folder",
            parentId:parentId,
        })

        return res.status(201).json({
            Folder
        })
    } catch (error) {
        return res.status(500).json({
                message:`create folder erros ${error}`
        })
    }
}


export const createFile=async (req,res) => {
    try {
        const {projectId,name,parentId,content="",language="plaintext"} = req.body;
        const userId = req.headers["x-user-id"];
        if(!projectId || !name || !parentId){
            return res.status(400).json({
                message:"projectid,parentId and name is reqquired"
            })
        }
        const exist = await File.findOne({
            name,
            projectId,
            parentId:parentId,
            isDeleted:false
        })

        if(!exist){
            return res.status(400).json({
                message:"folder already exists"
            })
        }

        const extension = name.includes(".")?name.split(".").pop():""

        const File = await File.create({
            owner:userId,
            name:name,
            projectId,
            type:"file",
            language,
            content,
            extension,
            size:content.length,
            parentId:parentId || null
        })

        return res.status(201).json({
            File
        })
    } catch (error) {
        return res.status(500).json({
                message:`create folder erros ${error}`
        })
    }
}