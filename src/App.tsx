import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import VeranstaltungsstammdatenPage from '@/pages/VeranstaltungsstammdatenPage';
import TeilnehmerstammdatenPage from '@/pages/TeilnehmerstammdatenPage';
import VeranstaltungsanmeldungPage from '@/pages/VeranstaltungsanmeldungPage';
import VeranstaltungsunterlagenPage from '@/pages/VeranstaltungsunterlagenPage';
import KommunikationPage from '@/pages/KommunikationPage';
import SchnellanmeldungPage from '@/pages/SchnellanmeldungPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="veranstaltungsstammdaten" element={<VeranstaltungsstammdatenPage />} />
          <Route path="teilnehmerstammdaten" element={<TeilnehmerstammdatenPage />} />
          <Route path="veranstaltungsanmeldung" element={<VeranstaltungsanmeldungPage />} />
          <Route path="veranstaltungsunterlagen" element={<VeranstaltungsunterlagenPage />} />
          <Route path="kommunikation" element={<KommunikationPage />} />
          <Route path="schnellanmeldung" element={<SchnellanmeldungPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}