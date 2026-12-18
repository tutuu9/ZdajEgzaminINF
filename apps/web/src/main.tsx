import { StrictMode, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-ext-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-ext-500.css';
import './workspace-base.css';
import './styles.css';
import './academy.css';
import { Entry, Landing } from './pages/Landing';
import { Setup } from './pages/Setup';
import { AppProvider } from './context';
import { Shell } from './components/Shell';
import { EmptyState } from './components/common';
import { ThemeProvider } from './theme';

const Home = lazy(() => import('./pages/Home').then((module) => ({ default: module.Home })));
const Courses = lazy(() =>
  import('./pages/Courses').then((module) => ({ default: module.Courses })),
);
const TopicCourse = lazy(() =>
  import('./pages/TopicCourse').then((module) => ({ default: module.TopicCourse })),
);
const Learn = lazy(() => import('./pages/Learn').then((module) => ({ default: module.Learn })));
const PracticeList = lazy(() =>
  import('./pages/PracticeList').then((module) => ({ default: module.PracticeList })),
);
const Workspace = lazy(() =>
  import('./pages/Workspace').then((module) => ({ default: module.Workspace })),
);
const Theory = lazy(() => import('./pages/Theory').then((module) => ({ default: module.Theory })));
const ExamDay = lazy(() =>
  import('./pages/ExamDay').then((module) => ({ default: module.ExamDay })),
);
const WhatsNew = lazy(() =>
  import('./pages/WhatsNew').then((module) => ({ default: module.WhatsNew })),
);
const Progress = lazy(() =>
  import('./pages/Progress').then((module) => ({ default: module.Progress })),
);
const Admin = lazy(() => import('./pages/Admin').then((module) => ({ default: module.Admin })));
const Faq = lazy(() => import('./pages/Faq').then((module) => ({ default: module.Faq })));
const Handbook = lazy(() =>
  import('./pages/Handbook').then((module) => ({ default: module.Handbook })),
);
const ShortPractice = lazy(() =>
  import('./pages/ShortPractice').then((module) => ({ default: module.ShortPractice })),
);
const ShortPracticeIndex = lazy(() =>
  import('./pages/ShortPractice').then((module) => ({ default: module.ShortPracticeIndex })),
);
const PostPractice = lazy(() =>
  import('./pages/ShortPractice').then((module) => ({ default: module.PostPractice })),
);

function RouteAlias({ to, task = false }: { to: string; task?: boolean }) {
  const location = useLocation();
  const { id } = useParams();
  return (
    <Navigate
      replace
      to={`${to}${task && id ? `/${encodeURIComponent(id)}` : ''}${location.search}${location.hash}`}
    />
  );
}
function LearningEntry() {
  const location = useLocation();
  return new URLSearchParams(location.search).has('temat') ? (
    <RouteAlias to="/nauka/podstawy" />
  ) : (
    <Home />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <AppProvider>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Entry />} />
              <Route path="start" element={<Landing />} />
              <Route path="plan" element={<Setup />} />
              <Route path="nauka" element={<LearningEntry />} />
              <Route path="nauka/kursy" element={<Courses />} />
              <Route path="nauka/kursy/:courseId" element={<TopicCourse />} />
              <Route path="nauka/podstawy" element={<Learn />} />
              <Route path="nauka/podrecznik" element={<Handbook />} />
              <Route path="nauka/podrecznik/:book" element={<Handbook />} />
              <Route path="nauka/podrecznik/:book/:chapter" element={<Handbook />} />
              <Route path="nauka/15-minut" element={<ShortPracticeIndex />} />
              <Route path="nauka/15-minut/join" element={<ShortPractice />} />
              <Route path="nauka/15-minut/group-by" element={<ShortPractice kind="group-by" />} />
              <Route path="nauka/15-minut/order-by" element={<ShortPractice kind="order-by" />} />
              <Route path="nauka/15-minut/alias" element={<ShortPractice kind="alias" />} />
              <Route path="nauka/15-minut/post" element={<PostPractice />} />
              <Route path="nauka/:id" element={<Learn />} />
              <Route path="katalog" element={<RouteAlias to="/arkusze" />} />
              <Route path="praktyka" element={<RouteAlias to="/arkusze" />} />
              <Route path="arkusze" element={<PracticeList />} />
              <Route path="arkusze/:id" element={<RouteAlias to="/praktyka" task />} />
              <Route path="praktyka/:id" element={<Workspace />} />
              <Route path="teoria" element={<Theory />} />
              <Route path="postepy" element={<RouteAlias to="/moje-prace" />} />
              <Route path="moje-prace" element={<Progress />} />
              <Route path="admin" element={<Admin />} />
              <Route path="faq" element={<Faq />} />
              <Route path="jak-wyglada-egzamin" element={<ExamDay />} />
              <Route path="co-nowego" element={<WhatsNew />} />
              <Route
                path="*"
                element={
                  <EmptyState title="Nie znaleziono tej strony" to="/" label="Wróć do pracowni">
                    Wybierz jeden z tematów w menu, aby wrócić do nauki.
                  </EmptyState>
                }
              />
            </Route>
          </Routes>
        </AppProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
