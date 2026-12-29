import { Terminal as XTerminal, } from "@xterm/xterm"
import { FitAddon } from '@xterm/addon-fit';
import { useEffect, useRef } from "react";
import {io} from "socket.io-client"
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

    const fitTerminal = () => {
        try {
            fitAddOn.fit()
        } catch (error) {
            console.log(error);      
        }
    }

    fitTerminal();
 
    const terminal_url = import.meta.env.VITE_TERMINAL_SERVICE_URL

    if(!terminal_url){
        terminal.write("\r\n\x1b[31mVITE_TERMINAL_URL missing\x1b[0m\r\n")
        return () => terminal.dispose()
    }

    const socket = io(terminal_url,{
        transports:["websocket"],
        withCredentials:true,
    })

    socket.on("connect", ()=> {
        console.log("socket connected ");
        fitTerminal();
        socket.emit("terminal:init",{projectId,userId,cols:terminal.cols,rows:terminal.rows})
    })

    socket.on("terminal:data",(data) => {
        terminal.write(String(data));
    })

    socket.on("terminal:ready",()=>{
        fitTerminal()
        socket.emit("terminal:resize",{cols:terminal.cols,rows:terminal.rows})
        terminal.focus()
    })

    const input = terminal.onData((data)=>{
        if(!socket.connected) return;
        socket.emit("terminal:write",data)
    })

    const resizeTerminal = () => {
        fitTerminal()
        if(!socket.connected) return;
        socket.emit("terminal:resize",{cols:terminal.cols,rows:terminal.rows})
    }

    window.addEventListener("resize",resizeTerminal)

    },[])
   
    return (
        <div>
        <div ref={containerRef}/>
        </div>
    )
}

export default Terminal
