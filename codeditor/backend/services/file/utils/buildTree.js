export const buildTree = async(files) =>{
    let map = {}
    let tree = []
    files.forEach(file => {
        map[file._id.toString()]={
            ...file.toObject(),
            children:[]
        }
    });

    files.forEach(file =>{
        const id = file._id.toString();
        const parentId = file.parentId;
        if(parentId){
            let parent = map[parentId.toString()]
            if(parent){
                parent.children.push(map[id])
            }
        }else{
            tree.push(map[id])
        }
    })
    return tree;
}   