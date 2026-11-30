import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Loader from './components/ui/Loader.jsx'
import { NAV_ITEMS } from './nav.js'
import Home from './pages/Home.jsx'
import Placeholder from './pages/Placeholder.jsx'

export default function App() {
  return (
    <>
      <Loader />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          {NAV_ITEMS.filter((item) => item.path !== '/').map((item) => (
            <Route key={item.path} path={item.path} element={<Placeholder {...item} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}
