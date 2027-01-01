import { Navigate, Route, Routes, useLocation, useSearchParams } from "react-router";
import { AppErrorBoundary } from "./components/layout";
import { AdminEditPage } from "./pages/AdminEditPage";
import { AiBasicsPage } from "./pages/AiBasicsPage";
import { AiLessonPage } from "./pages/AiLessonPage";
import { AiLessonPlayPage } from "./pages/AiLessonPlayPage";
import { AiMixPage, AiPracticePage } from "./pages/AiPracticePage";
import { CaseStudyPage } from "./pages/CaseStudyPage";
import { DesignPreview } from "./pages/DesignPreviewPage";
import { DetailedDevicePage } from "./pages/DetailedDevicePage";
import { DeviceHubPage } from "./pages/DeviceHubPage";
import { HubDraftPage } from "./pages/HubDraftPage";
import { ExperimentPage } from "./pages/ExperimentPage";
import { GuidePage } from "./pages/GuidePage";
import { HomePage } from "./pages/HomePage";
import { LabPage } from "./pages/LabPage";
import { LabPracticePage } from "./pages/LabPracticePage";
import { LifeScienceCoursePage } from "./pages/LifeScienceCoursePage";
import { LifeScienceExercisePage } from "./pages/LifeScienceExercisePage";
import { LifeScienceExercisesPage } from "./pages/LifeScienceExercisesPage";
import { LifeSciencePage } from "./pages/LifeSciencePage";
import { PracticeListPage } from "./pages/PracticeListPage";
import { PracticePage } from "./pages/PracticePage";
import { AchievementsPage } from "./pages/AchievementsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SignInPage } from "./pages/SignInPage";
import { StartPage } from "./pages/StartPage";

export default function App() {
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();

  return (
    // Keyed by path: after a crash, going to another page renders it fresh.
    <AppErrorBoundary key={pathname}>
      {searchParams.has("preview") ? <DesignPreview /> : <AppRoutes />}
    </AppErrorBoundary>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<StartPage />} />
      <Route path="/life-science" element={<LifeSciencePage />} />
      <Route path="/life-science/exercises" element={<LifeScienceExercisesPage />} />
      <Route path="/life-science/exercises/:slug" element={<LifeScienceExercisePage />} />
      <Route path="/life-science/:slug" element={<LifeScienceCoursePage />} />
      <Route path="/case-studies" element={<HomePage />} />
      <Route path="/practice" element={<PracticeListPage />} />
      <Route path="/case-studies/new" element={<AdminEditPage kind="case-studies" />} />
      <Route path="/case-studies/:slug" element={<CaseStudyPage />} />
      <Route path="/case-studies/:slug/edit" element={<AdminEditPage kind="case-studies" />} />
      <Route path="/case-studies/:slug/practice" element={<PracticePage />} />
      <Route path="/case-studies/:slug/guide" element={<GuidePage />} />
      <Route path="/chemistry-lab" element={<LabPage />} />
      <Route path="/chemistry-lab/new" element={<AdminEditPage kind="experiments" />} />
      <Route path="/chemistry-lab/:slug" element={<ExperimentPage />} />
      <Route path="/chemistry-lab/:slug/edit" element={<AdminEditPage kind="experiments" />} />
      <Route
        path="/chemistry-lab/:slug/practice"
        element={<LabPracticePage />}
      />
      <Route path="/ai-basics" element={<AiBasicsPage />} />
      <Route path="/ai-basics/:slug" element={<AiLessonPage />} />
      <Route path="/ai-basics/:slug/play" element={<AiLessonPlayPage />} />
      <Route path="/ai-basics/:slug/practice" element={<AiPracticePage />} />
      <Route path="/ai-basics/mix/:level" element={<AiMixPage />} />
      <Route path="/device-hub" element={<DeviceHubPage />} />
      <Route path="/device-hub/drafts/:id" element={<HubDraftPage />} />
      <Route path="/device-hub/:slug" element={<DetailedDevicePage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/achievements" element={<AchievementsPage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
