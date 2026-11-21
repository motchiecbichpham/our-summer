import { Route, Routes, useSearchParams } from 'react-router'
import { CaseStudyPage } from './pages/CaseStudyPage'
import { DesignPreview } from './pages/DesignPreview'
import { HomePage } from './pages/HomePage'

export default function App() {
  const [searchParams] = useSearchParams()

  // ?preview shows the design-system preview
  if (searchParams.has('preview')) return <DesignPreview />

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/case-studies/:slug" element={<CaseStudyPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}
