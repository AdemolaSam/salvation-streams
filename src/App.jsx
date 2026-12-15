import { lazy, Suspense } from 'react'
import { Routes, Route, Outlet } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import { ContentProvider } from './data/ContentProvider'

import Home from './pages/Home'
import About from './pages/About'
import Activities from './pages/Activities'
import Events from './pages/Events'
import Testimonies from './pages/Testimonies'
import Sermons from './pages/Sermons'
import Give from './pages/Give'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import NotFound from './pages/NotFound'

// Loaded only at /admin, so visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'))

function PublicLayout() {
  return (
    <ContentProvider>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </ContentProvider>
  )
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/:section?" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/events" element={<Events />} />
          <Route path="/testimonies" element={<Testimonies />} />
          <Route path="/sermons" element={<Sermons />} />
          <Route path="/give" element={<Give />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  )
}
