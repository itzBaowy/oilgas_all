import React from "react";
import { Package, Droplet } from "lucide-react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import NavigationTabs from "@/components/common/NavigationTabs";

const InventoryNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { role } = useParams();

  const tabs = [
    { id: "equipment", label: "Equipment", icon: Package },
    { id: "oil", label: "Oil", icon: Droplet },
  ];

  // Determine active tab based on current URL path
  const activeTab = location.pathname.includes("/oil-") ? "oil" : "equipment";

  const handleTabChange = (tab) => {
    const currentPath = location.pathname;
    
    // Determine current action (control, receive, dispatch, transfer)
    let targetPath;
    
    if (tab.id === "equipment") {
      // Switching to Equipment
      if (currentPath.includes("receive")) {
        targetPath = `/${role}/warehouse-receive`;
      } else if (currentPath.includes("dispatch") || currentPath.includes("transfer")) {
        targetPath = `/${role}/warehouse-dispatch`;
      } else {
        targetPath = `/${role}/inventory-control`;
      }
    } else if (tab.id === "oil") {
      // Switching to Oil
      if (currentPath.includes("receive")) {
        targetPath = `/${role}/oil-receive`;
      } else if (currentPath.includes("dispatch") || currentPath.includes("transfer")) {
        targetPath = `/${role}/oil-transfer`;
      } else {
        targetPath = `/${role}/oil-transaction`;
      }
    }
    
    if (targetPath) {
      navigate(targetPath);
    }
  };

  return (
    <NavigationTabs
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      variant="pill"
      size="md"
    />
  );
};

export default InventoryNavbar;


