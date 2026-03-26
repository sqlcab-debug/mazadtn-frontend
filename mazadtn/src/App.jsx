import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./Layout";
import { AuthProvider } from "./lib/AuthContext";

import Home from "./pages/Home";
import Catalogue from "./pages/Catalogue";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import LotDetail from "./pages/LotDetail";
import NotFound from "./pages/NotFound";
import UserSpace from "./pages/UserSpace";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogue" element={<Catalogue />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/user-space" element={<UserSpace />} />
            <Route path="/lot/:id" element={<LotDetail />} />
            <Route path="/LotDetail" element={<Navigate to="/catalogue" replace />} />
            <Route path="*" element={<NotFound />} />
	    
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
