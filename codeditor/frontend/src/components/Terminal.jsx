import { Terminal as XTerminal, } from "@xterm/xterm"
import { FitAddon } from '@xterm/addon-fit';
import { useEffect, useRef } from "react";
import "@xterm/xterm/css/xterm.css"
const Terminal = ({ projectId, userId }) => {
    const containerRef = useRef(null)

    useEffect(()=>{
        if(!projectId || !userId) return;
        const terminal = new XTerminal({
        cursorBlink: true,
        cursorStyle: "block",
        fontSize: 13,
        fontFamily:
            "Menlo, Monaco, Consolas, monospace",
        scrollback: 5000,

        theme: {
            background: "#0d0d0f",
            foreground: "#d4d4d4",
            cursor: "#ffffff",
            selectionBackground: "#264f78",
        },
    })


    const fitAddOn = new FitAddon()
    terminal.loadAddon(fitAddOn)
    terminal.open(containerRef.current)

    const terminal_url = import.meta.env.VITE_TERMINAL_SERVICE_URL
    },[])
   
    return (
        <div>
        <div ref={containerRef}/>
        </div>
    )
}

export default Terminal
