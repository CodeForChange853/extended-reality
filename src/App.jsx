import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RequireRole from './components/RequireRole.jsx'
import RequireUser from './components/RequireUser.jsx'
import Loader from './components/ui/Loader.jsx'
import { NAV_ITEMS } from './nav.js'
import About from './pages/About.jsx'
import ArGuide from './pages/ArGuide.jsx'
import Assets from './pages/Assets.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ExpertCall from './pages/ExpertCall.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Manuals from './pages/Manuals.jsx'
import RepairBench from './pages/RepairBench.jsx'
import Reports from './pages/Reports.jsx'
import TaskLog from './pages/TaskLog.jsx'
import VrTraining from './pages/VrTraining.jsx'

const PAGES = {
  '/': Home,
  '/manuals': Manuals,
  '/ar-guide': ArGuide,
  '/expert-call': ExpertCall,
  '/vr-training': VrTraining,
  '/repair-bench': RepairBench,
  '/task-log': TaskLog,
  '/dashboard': Dashboard,
  '/assets': Assets,
  '/reports': Reports,
  '/about': About,
}

export default function App() {
  return (
    <>
      <Loader />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireUser />}>
          <Route element={<Layout />}>
            {NAV_ITEMS.map((item) => {
              const Page = PAGES[item.path]
              return (
                <Route
                  key={item.path}
                  path={item.path}
                  element={
                    <RequireRole path={item.path}>
                      <Page />
                    </RequireRole>
                  }
                />
              )
            })}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </>
  )
}
