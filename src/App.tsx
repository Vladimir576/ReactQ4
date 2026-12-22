/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Character Catalog here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { Route, Routes } from "react-router-dom";
import AboutPage from "./pages/AboutPage/AboutPage";
import CatalogPage from "./pages/CatalogPage/CatalogPage";
import CharacterDetails from "./pages/CharacterDetails/CharacterDetails";
import NotFoundPage from "./pages/NotFoundPage/NotFoundPage";

import SiteLayout  from './components/SiteLayout/SiteLayout';

export  function App() {
  return (
    <Routes>
      <Route path="/" element={<SiteLayout />}>
        <Route element={<CatalogPage />}>
          <Route index element={null} />
          <Route path="characters/:characterId" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

