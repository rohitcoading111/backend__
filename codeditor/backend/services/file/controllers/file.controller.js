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

export const updateFile=async (req,res) => {
    try {
        const {name,content} = req.body;
        const userId = req.headers["x-user-id"];
        
        const file = await File.findOne({
            _id:req.params.id,
            owner:userId,
            isDeleted:false
        })

        if(!file){
            return res.status(400).json({
                message:"file not found"
            })
        }

        if(name){
            file.name = name
            const extension = name.includes(".")?name.split(".").pop():""
        }
        if(content!== undefined){
            file.content = content,
            file.size = content.length
        }
        await file.save();

        return res.status(201).json({
            file
        })
    } catch (error) {
        return res.status(500).json({
                message:`file update erros ${error}`
        })
    }
}

export const deleteFile=async (req,res) => {
    try {
        const file = await File.findByIdAndUpdate(req.params.id,{
            isDeleted:true
        });
        return res.status(200).json(file)
    } catch (error) {
        return res.status(500).json({
                message:`file delete erros ${error}`
        })
    }
}

export const getFile = async(req,res) =>{
    try {
        const userId = req.headers["x-user-id"];
        
        const file = await File.findOne({
            _id:req.params.id,
            owner:userId,
            isDeleted:false
        })

        if(!file){
            return res.status(400).json({
                message:"file not found"
            })
        }

        return res.status(201).json({
            file
        })
    } catch (error) {
        return res.status(500).json({
                message:`get file erros ${error}`
        })
    }
}