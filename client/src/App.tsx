import { Navigate, Route, Routes } from "react-router";
import CharacterDetailsPage from "./pages/CharacterDetailsPage.js";
import CharacterListPage from "./pages/CharacterListPage.js";
import CreateCharacterPage from "./pages/CreateCharacterPage.js";
import EditCharacterPage from "./pages/EditCharacterPage.js";
import LandingPage from "./pages/LandingPage.js";
import { LanguageProvider, LanguageSwitcher } from "./i18n.js";
import "./App.css";

function App() {
  return (
    <LanguageProvider>
      <LanguageSwitcher />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/create-character" element={<CreateCharacterPage />} />
        <Route path="/character-list" element={<CharacterListPage />} />
        <Route path="/character/:id" element={<CharacterDetailsPage />} />
        <Route path="/edit-character/:id" element={<EditCharacterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </LanguageProvider>
  );
}

export default App;
