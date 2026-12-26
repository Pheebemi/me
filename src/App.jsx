import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";

import Home from "./pages/Home";
import PrivacyPolicy from "./pages/PrivacyPolicy";

const App = () => (
  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Routes>
      <Route path='/' element={<Home />} />
      <Route path='/privacy-policy' element={<PrivacyPolicy />} />
    </Routes>
    <SpeedInsights />
    <Analytics />
  </BrowserRouter>
);

export default App;
