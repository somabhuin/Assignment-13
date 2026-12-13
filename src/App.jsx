
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Assignment13 from "./pages/Assignment13";

import "./pages/Assignment13.css";

function App()
{
  return (
    <BrowserRouter>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Assignment13 />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
