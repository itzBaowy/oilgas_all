import * as S from "./../styles/Sidebar.styled";
import {
  LayoutDashboard,
  Users,
  Settings,
  FileText,
  Warehouse,
  Gauge,
  Package,
  AlertTriangle,
  Wrench,
  Activity,
  Boxes,
  ClipboardList,
  Database,
  ChevronDown,
  Move3d,
  NotebookTabs,
  Info,
  List,
  ArrowUpRight,
  ArrowDownLeft,
  ClipboardClock,
  SearchAlert,
  Droplet,
  Globe,
  MessageSquare,
} from "lucide-react";
import {
  buildMenuByPermissions,
  filterMenu,
  menuConfig,
} from "../../configs/menuConfig";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { TooltipCommon } from "./Tooltip";

const iconMap = {
  LayoutDashboard,
  Users,
  Settings,
  FileText,
  Warehouse,
  Gauge,
  Package,
  AlertTriangle,
  Wrench,
  Activity,
  Boxes,
  ClipboardList,
  Database,
  Move3d,
  Info,
  NotebookTabs,
  List,
  ArrowDownLeft,
  ArrowUpRight,
  ClipboardClock,
  SearchAlert,
  Droplet,
  Globe,
  MessageSquare,
};

const Sidebar = ({
  isCollapsed,
  isMobileOpen,
  onToggle,
  onMobileClose,
  setMenuItem,
  permissions,
}) => {
  const [openMenus, setOpenMenus] = useState({});
  const location = useLocation();
  const navigate = useNavigate();

  // Dùng matchMedia thay vì window.innerWidth
  // matchMedia hoạt động đúng với cả DevTools device toolbar
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia("(max-width: 768px)").matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    const handler = (e) => setIsMobile(e.matches);
    // dùng addEventListener thay vì addListener (deprecated)
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const role = location.pathname.split("/")[1];
  const normalizedRole = String(role || "").toLowerCase();
  const isEngineerRole = normalizedRole === "engineer";
  const isSupervisorRole = normalizedRole === "supervisor";
  const allowedIds = buildMenuByPermissions(permissions);
  const menu = filterMenu(menuConfig, allowedIds)
    .map((category) => ({
      ...category,
      items: category.items
        .map((item) => {
          if (item.id === "my-tasks" && !isEngineerRole) return null;

          if (!item.subItems) return item;

          const filteredSubItems = item.subItems.filter(
            (sub) =>
              sub.id !== "incident-management.action-approval" || isSupervisorRole,
          );

          return {
            ...item,
            subItems: filteredSubItems,
          };
        })
        .filter(Boolean)
        .filter((item) => !item.subItems || item.subItems.length > 0),
    }))
    .filter((category) => category.items.length > 0);

  const handleBackToDashboard = () => {
    navigate(`/${role}/dashboard`);
  };

  const toggleSubMenu = (id) => {
    if (isCollapsed) return;
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubItems = (item, hasSubItems) => {
    if (!hasSubItems) {
      navigate(`${item.path}`);
    } else if (hasSubItems && isCollapsed) {
      onToggle(false);
    } else {
      toggleSubMenu(item.id);
    }
  };

  const checkIsActive = (item, isCollapsed) => {
    const isPathActive = (path) => {
      const regex = new RegExp(`(^|/)${path}(/|$)`);
      return regex.test(location.pathname);
    };
    if (item.subItems && isCollapsed) {
      return item.subItems.some((sub) => isPathActive(sub.path));
    }
    return isPathActive(item.path);
  };

  const handleSidebarClick = () => {
    if (isMobile) return;
    onToggle(!isCollapsed);
  };

  // Trên mobile sidebar luôn hiện full (không collapsed)
  const effectiveCollapsed = isMobile ? false : isCollapsed;

  return (
    <>
      <S.MobileOverlay $isOpen={isMobileOpen} onClick={onMobileClose} />
      <S.SidebarContainer
        $isCollapsed={isCollapsed}
        $isMobileOpen={isMobileOpen}
        onClick={handleSidebarClick}
      >
        <S.LogoSection
          $isCollapsed={effectiveCollapsed}
          onClick={(e) => {
            e.stopPropagation();
            handleBackToDashboard();
          }}
        >
          <S.LogoIcon>OR</S.LogoIcon>
          {!effectiveCollapsed && <S.LogoImage src="/OilRigLogo.png" />}
        </S.LogoSection>

        <S.SidebarMenu>
          {menu.map((category) => (
            <div key={category.category}>
              {!effectiveCollapsed && (
                <S.CategoryLabel $isCollapsed={effectiveCollapsed}>
                  {category.category}
                </S.CategoryLabel>
              )}

              {category.items.map((item) => {
                const Icon = iconMap[item.icon];
                const isOpen = openMenus[item.id];
                const hasSubItems = item.subItems && item.subItems.length > 0;

                return (
                  <S.MenuItemWrapper key={item.id}>
                    <S.MenuButton
                      $isCollapsed={effectiveCollapsed}
                      $isActive={checkIsActive(item, effectiveCollapsed)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuItem(item.label);
                        handleSubItems(item, hasSubItems);
                      }}
                    >
                      {Icon && effectiveCollapsed ? (
                        <TooltipCommon
                          text={item.label}
                          side={"right"}
                          bgColor={"#E6884D"}
                        >
                          <Icon />
                        </TooltipCommon>
                      ) : (
                        <Icon />
                      )}

                      <S.MenuText $isCollapsed={effectiveCollapsed}>
                        {item.label}
                      </S.MenuText>

                      {hasSubItems && (
                        <ChevronDown
                          className="chevron-icon"
                          size={14}
                          style={{
                            marginLeft: "auto",
                            transform: isOpen ? "rotate(180deg)" : "none",
                            transition: "0.2s",
                          }}
                        />
                      )}
                    </S.MenuButton>

                    {hasSubItems && (
                      <S.SubMenuContainer $isOpen={isOpen && !effectiveCollapsed}>
                        {item.subItems.map((sub) => {
                          const SubIcon = iconMap[sub.icon];
                          const isSubActive = new RegExp(
                            `(^|/)${sub.name}(/|$)`
                          ).test(location.pathname);
                          return (
                            <S.SubMenuItem
                              key={sub.id}
                              $isActive={isSubActive}
                              onClick={(e) => {
                                e.stopPropagation();
                                setMenuItem(sub.label);
                                navigate(`${sub.path}`);
                                if (isMobile) onMobileClose();
                              }}
                            >
                              {SubIcon && <SubIcon />}
                              <S.MenuText>{sub.label}</S.MenuText>
                            </S.SubMenuItem>
                          );
                        })}
                      </S.SubMenuContainer>
                    )}
                  </S.MenuItemWrapper>
                );
              })}
            </div>
          ))}
        </S.SidebarMenu>
      </S.SidebarContainer>
    </>
  );
};

export default Sidebar;