import graph from "../graph/graph.js"
export const chat = async (req,res) => {
    try {
        const {projectId,message}= req.body()
        const userId = req.headers["x-use-id"]
        if(!projectId){
            return res.status(400).json({
                message:"project id not found"
            })
        }
        if(!message){
            return res.status(400).json({
                message:"message not found"
            })
        }
        const graphData = await graph({projectId,userId})
    } catch (error) {
        
    }
}