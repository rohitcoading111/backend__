import React, { useState } from 'react'
import {motion} from "motion/react"
import {ActivityIcon, Files} from "lucide-react"
function ActivityIcon({icon:Icon,label,active,onClick}){
    const[hovered , setHovered] = useState(false)
    return (
        <div 
        onMouseEnter={()=>setHovered(true)}
        onMouseLeave={()=>setHovered(false)}
        className='reletive'>  
            
        </div>
    )
}
const ActivityBar = () => {
const {showExplorer , setShowExplorer} = useState(false)
  return (
    <div className='flex w-14 shrink-0 flex-col items-center gap-2 border-r border-white/[0.06] bg-[#111113]/90 py-3'>
        <ActivityIcon
        icon={Files}
        label={"Explorer"}
        active={showExplorer}
        onClick={()=>setShowExplorer(p=>!p)}
        />
    </div>
  )
}

export default ActivityBar
