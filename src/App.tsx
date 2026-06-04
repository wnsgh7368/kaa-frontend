import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import HeroPage from './pages/00.Hero/HeroPage';
import MainPage from './pages/00.Main/MainPage';
import ResultsPage from './pages/00.Results/ResultsPage';
import CulturePage from './pages/01.Culture/CulturePage';
import PromptLabPage from './pages/02.PromptLab/PromptLabPage';
import SynapseGamePage from './pages/03.SynapseGame/SynapseGamePage';
import OJTSatisfactionPage from './pages/05.OJTSatisfaction/OJTSatisfactionPage';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HeroPage />} />
          <Route path="/main" element={<MainPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/culture" element={<CulturePage />} />
          <Route path="/prompt-lab" element={<PromptLabPage />} />
          <Route path="/synapse-game" element={<SynapseGamePage />} />
          <Route path="/ojt-satisfaction" element={<OJTSatisfactionPage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
