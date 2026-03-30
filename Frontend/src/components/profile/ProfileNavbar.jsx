import { User, Lock, ArrowLeft } from "lucide-react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import * as S from "./styles/ProfileNavbar.styled";
import { Button } from "../ui/button";
import NavigationTabs from "../common/NavigationTabs";

const ProfileNavbar = ({ activeTab, onTabChange }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { role } = useParams();

  const tabs = [
    { id: "overview", label: "Overview", icon: User, path: "overview" },
    { id: "security", label: "Security", icon: Lock, path: "security" },
  ];

  const handleTabClick = (tab) => {
    onTabChange(tab.id);
    navigate(tab.path); // Navigate relative, không cần full path
  };

  const handleBackToDashboard = () => {
    navigate(`/${role}/dashboard`);
  };

  // Xác định active tab dựa vào URL
  const currentTab =
    tabs.find((tab) => location.pathname.includes(tab.id))?.id || activeTab;

  return (
    <S.ProfileNavbar>
      <Button variant="secondary" onClick={handleBackToDashboard}>
        <ArrowLeft />
        BACK
      </Button>
      <NavigationTabs
        tabs={tabs}
        activeTab={currentTab}
        onTabChange={handleTabClick}
        variant="pill"
        size="md"
      />
    </S.ProfileNavbar>
  );
};

export default ProfileNavbar;
