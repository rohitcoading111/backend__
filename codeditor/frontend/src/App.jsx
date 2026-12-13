import React from 'react'
import {auth, googleProvider} from "../firebase.js"
import { signInWithPopup } from "firebase/auth"
import {login} from "./features/login.js"
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Dashboard from "./pages/Dashboard.jsx"
const App = () => {
  
  const handleLogin = async ()=>{
    const result = await signInWithPopup(auth,googleProvider)
    const token = await result.user.getIdToken();
    const data = await login(token)
    console.log(data);
  }
  return (
    <BrowserRouter >
      <Routes>
         <Route path='/'  element={<Dashboard/>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
