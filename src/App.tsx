import { Routes, Route } from 'react-router-dom';
import { TopNav } from './components/nav/TopNav';
import { HomePage } from './components/home/HomePage';
import { JourneyPage } from './components/journey/JourneyPage';
import { CountryPage } from './components/journey/CountryPage';
import { AdminPage } from './components/admin/AdminPage';

function App() {
  return (
    <div className="min-h-screen bg-cream-bg text-ink-soft">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/journey" element={<JourneyPage />} />
          <Route path="/journey/country/:countrySlug" element={<CountryPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
