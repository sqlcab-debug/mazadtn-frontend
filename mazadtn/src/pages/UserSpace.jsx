import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import mazadLogo from "../assets/mazadtn-logo.png";
import UserSidebar from "../components/user/UserSidebar";
import UserContentPanel from "../components/user/UserContentPanel";

function getStoredUser() {
  try {
    return (
      JSON.parse(localStorage.getItem("user")) ||
      JSON.parse(localStorage.getItem("auth_user")) ||
      JSON.parse(localStorage.getItem("currentUser")) ||
      null
    );
  } catch {
    return null;
  }
}

export default function UserSpace() {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState("profile");

  const user = useMemo(() => getStoredUser(), []);
  const userName =
    user?.full_name ||
    user?.name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(" ").trim() ||
    user?.email ||
    "Utilisateur";

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("auth_user");
    localStorage.removeItem("currentUser");
    window.dispatchEvent(new Event("storage"));
    navigate("/");
    window.location.reload();
  }

  return (
    <div className="min-h-[calc(100vh-120px)] bg-[#f7f8fb]">
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-[1450px] mx-auto px-4 py-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
              <img src={mazadLogo} alt="MazadTN" className="w-12 h-12 object-contain" />
            </div>

            <div>
              <h1 className="text-[32px] leading-9 font-bold text-slate-900">
                Espace utilisateur
              </h1>
              <div className="text-sm text-slate-500 mt-1">
                MazadTN — {userName}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1450px] mx-auto px-4 py-8">
        <div className="flex items-start gap-8">
          <UserSidebar
            currentTab={currentTab}
            onChange={setCurrentTab}
            userName={userName}
            onLogout={handleLogout}
          />

          <UserContentPanel currentTab={currentTab} userName={userName} />
        </div>
      </div>
    </div>
  );
}
