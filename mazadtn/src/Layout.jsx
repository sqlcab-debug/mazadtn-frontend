import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Footer from "./components/Footer";
import HomeHeroHeader from "./components/home/HomeHeroHeader";
import HomeCategoryStrip from "./components/home/HomeCategoryStrip";
import TopStrip from "./components/home/TopStrip";

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const pathname = location.pathname || "/";
  const hideHeader = pathname === "/login";
  const showCategoryStrip = pathname === "/";

  const submitSearch = () => {
    const q = String(search || "").trim();
    if (!q) {
      navigate("/catalogue");
      return;
    }
    navigate(`/catalogue?search=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {!hideHeader && (
        <>
          <TopStrip />
          <HomeHeroHeader
            search={search}
            setSearch={setSearch}
            onSearchSubmit={submitSearch}
          />
          {showCategoryStrip && <HomeCategoryStrip />}
        </>
      )}

      <main>{children}</main>
    
      <Footer />
</div>
  );
}

