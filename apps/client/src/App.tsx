import { Routes, Route, Navigate } from "react-router-dom";
import { HalliGalliApp } from "./games/halli-galli/HalliGalliApp";
import { ChapeuApp } from "./games/chapeu/ChapeuApp";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/halligalli" replace />} />
      <Route path="/halligalli/*" element={<HalliGalliApp />} />
      <Route path="/chapeu/*" element={<ChapeuApp />} />
    </Routes>
  );
}
