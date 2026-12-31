import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Dashboard from "./pages/Dashboard.jsx"
import { me } from './features/login.js'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice.js'
import ProjectPage from './pages/ProjectPage.jsx'
import Plan from './pages/Plan.jsx'
const App = () => {
  const dispatch = useDispatch()
  useEffect(()=>{
    const fetchme = async()=> {
      const data = await me()
      dispatch(setUserData(data));
    }
    fetchme();
  },[])
  return (
    <BrowserRouter >
      <Routes>
         <Route path='/'  element={<Dashboard/>} />
         <Route path='/project/:id'  element={<ProjectPage/>} />
         <Route path='/plan'  element={<Plan/>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
