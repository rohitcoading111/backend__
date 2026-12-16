import Project from "../models/project.models.js"

const createProject = async (req,res) => {
    try {
        const userId = req.headers["x-user-id"]
        if(!userId){
            return res.status(401).json({
                message:"user id is required"
            })
        }

        const {name,description} = req.body

        const project = await Project.create({
            owner:userId,
            name,
            description
        })

        return res.status(201).json(project)
    } catch (error) {
        return res.status(500).json({message:`create project error ${error}`})
    }
}

const getProject = async (req,res) => {
    try {
        const userId = req.headers["x-user-id"]
        if(!userId){
            return res.status(401).json({
                message:"user id is required"
            })
        }

       const projects = Project.find({
        owner:userId
       }).sort({updatedAt:-1})

        return res.status(200).json(projects)
    } catch (error) {
        return res.status(500).json({message:`get projects error ${error}`})
    }
}

const getProjectbyId = async (req,res) => {
    try {
        const {id} = req.params
        const project = Project.findById(id);
        project.lastOpenedAt=new Date.now();
        await project.save();
        return res.status(200).json(project)
    } catch (error) {
        return res.status(500).json({message:`get project by id error ${error}`})
    }
}

const getStarred = async (req,res) => {
    try {
        const userId = req.headers["x-user-id"]
        if(!userId){
            return res.status(401).json({
                message:"user id is required"
            })
        }

       const projects = Project.find({
        owner:userId,
        starred:true
       }).sort({updatedAt:-1})

        return res.status(200).json(projects)
    } catch (error) {
        return res.status(500).json({message:`get starred error ${error}`})
    }
}
