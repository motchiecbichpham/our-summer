import { Navigate, Route, Routes, useSearchParams } from 'react-router'
import { HomeRedirect } from './auth/RequireSession'
import { PageShell } from './components/layout'
import { AdminPage } from './pages/AdminPage'
import { CaseStudyPage } from './pages/CaseStudyPage'
import { DesignPreview } from './pages/DesignPreview'
import { DeviceHubPage } from './pages/DeviceHubPage'
import { ExperimentPage } from './pages/ExperimentPage'
import { GuidePage } from './pages/GuidePage'
import { HomePage } from './pages/HomePage'
import { LabPage } from './pages/LabPage'
import { LabPracticePage } from './pages/LabPracticePage'
import { PracticeListPage } from './pages/PracticeListPage'
import { PracticePage } from './pages/PracticePage'
import { ProfilePage } from './pages/ProfilePage'
import { SignInPage } from './pages/SignInPage'

export default function App() {
  const [searchParams] = useSearchParams()

  if (searchParams.has('preview')) return <DesignPreview />

  return (
    <Routes>
      <Route path="/" element={<HomeRedirect loading={<PageShell activeNavId="cases">{null}</PageShell>} />} />
      <Route path="/case-studies" element={<HomePage />} />
      <Route path="/practice" element={<PracticeListPage />} />
      <Route path="/case-studies/:slug" element={<CaseStudyPage />} />
      <Route path="/case-studies/:slug/practice" element={<PracticePage />} />
      <Route path="/case-studies/:slug/guide" element={<GuidePage />} />
      <Route path="/chemistry-lab" element={<LabPage />} />
      <Route path="/chemistry-lab/:slug" element={<ExperimentPage />} />
      <Route path="/chemistry-lab/:slug/practice" element={<LabPracticePage />} />
      <Route path="/device-hub" element={<DeviceHubPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="*" element={<Navigate to="/case-studies" replace />} />
    </Routes>
  )
}
