import Project from "../models/project.models.js";
import redis from "../../../shared/redis/redis.js";

export const createProject = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];
        if (!userId) {
            return res.status(401).json({ message: "user id is required" });
        }

        const { name, description } = req.body;

        const project = await Project.create({
            owner: userId,
            name,
            description
        });

        await redis.del(`projects-${userId}`);
        return res.status(201).json(project);
    } catch (error) {
        return res.status(500).json({ message: `create project error: ${error.message}` });
    }
};

export const getProject = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];
        if (!userId) {
            return res.status(401).json({ message: "user id is required" });
        }

        const key = `projects-${userId}`;
        const result = await redis.get(key);
        if (result) {
            return res.status(200).json(JSON.parse(result));
        }

        const projects = await Project.find({ owner: userId }).sort({ updatedAt: -1 });
        await redis.set(key, JSON.stringify(projects));
        
        return res.status(200).json(projects);
    } catch (error) {
        return res.status(500).json({ message: `get projects error: ${error.message}` });
    }
};

export const getProjectbyId = async (req, res) => {
    try {
        const { id } = req.params;
        const project = await Project.findById(id);
        if (!project) {
            return res.status(404).json({ message: "project not found" });
        }

        project.lastOpenedAt = Date.now();
        await project.save();
        
        return res.status(200).json(project);
    } catch (error) {
        return res.status(500).json({ message: `get project by id error: ${error.message}` });
    }
};

export const getStarred = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];
        if (!userId) {
            return res.status(401).json({ message: "user id is required" });
        }

        const key = `starred-projects-${userId}`;
        const result = await redis.get(key);
        if (result) {
            return res.status(200).json(JSON.parse(result));
        }

        const projects = await Project.find({
            owner: userId,
            starred: true
        }).sort({ updatedAt: -1 });

        await redis.set(key, JSON.stringify(projects));
        return res.status(200).json(projects);
    } catch (error) {
        return res.status(500).json({ message: `get starred error: ${error.message}` });
    }
};

export const toggleStar = async (req, res) => {
    try {
        const { id } = req.params;
        const project = await Project.findById(id);
        if (!project) {
            return res.status(404).json({ message: "project not found" });
        }

        project.starred = !project.starred;
        await project.save();

        // Dono caches clear karein kyunki project list aur starred list dono badli hain
        await redis.del(`starred-projects-${project.owner}`);
        await redis.del(`projects-${project.owner}`);

        return res.status(200).json(project);
    } catch (error) {
        return res.status(500).json({ message: `toggle starred error: ${error.message}` });
    }
};

export const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        const project = await Project.findByIdAndDelete(id);
        if (!project) {
            return res.status(404).json({ message: "project not found" });
        }

        // Dono caches clear karein
        await redis.del(`projects-${project.owner}`);
        await redis.del(`starred-projects-${project.owner}`);

        return res.status(200).json(project);
    } catch (error) {
        return res.status(500).json({ message: `project delete error: ${error.message}` });
    }
};
