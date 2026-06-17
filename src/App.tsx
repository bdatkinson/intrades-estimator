import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { JobListPage } from './pages/JobListPage'
import { NewJobPage } from './pages/NewJobPage'
import { JobPage } from './pages/JobPage'
import { ConfirmationPage } from './pages/ConfirmationPage'
import { EstimateOutputPage } from './pages/EstimateOutputPage'
import { PostmortemPage } from './pages/PostmortemPage'
import { GraveyardPage } from './pages/GraveyardPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<JobListPage />} />
          <Route path="/jobs/new" element={<NewJobPage />} />
          <Route path="/jobs/:id" element={<JobPage />} />
          <Route path="/jobs/:id/confirm" element={<ConfirmationPage />} />
          <Route path="/jobs/:id/estimate" element={<EstimateOutputPage />} />
          <Route path="/jobs/:id/postmortem" element={<PostmortemPage />} />
          <Route path="/graveyard" element={<GraveyardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
