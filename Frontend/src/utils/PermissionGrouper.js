import { menuConfig } from "@/configs/menuConfig";

export const groupPermissionsByCategory = (permissions) => {
  // Kiểm tra nếu có quyền ALL
  const hasAllPermissions = permissions.some(
    (p) => p.toUpperCase() === "ALL" || p.toLowerCase() === "all"
  );

  if (hasAllPermissions) {
    return [{
      name: "ADMIN",
      permissions: ["Admin has all system permissions"],
      isAdmin: true
    }];
  }

  const categoryMap = new Map();

  // Tạo map từ menuConfig để ánh xạ permission name -> category
  menuConfig.forEach((category) => {
    category.items.forEach((item) => {
      if (item.subItems) {
        item.subItems.forEach((subItem) => {
          categoryMap.set(subItem.name, category.category);
        });
      } else {
        categoryMap.set(item.name, category.category);
      }
    });
  });

  // Nhóm permissions theo category
  const grouped = {};
  
  permissions.forEach((permission) => {
    // Tìm category phù hợp dựa vào tên permission
    let category = "Other";
    const permissionLower = permission.toLowerCase().replace(/_/g, "-");
    
    for (const [menuName, categoryName] of categoryMap.entries()) {
      const menuNameLower = menuName.toLowerCase().replace(/_/g, "-");
      if (permissionLower.includes(menuNameLower) || menuNameLower.includes(permissionLower)) {
        category = categoryName;
        break;
      }
    }

    // Nhóm các permission keywords
    if (permission.includes("WAREHOUSE") || permission.includes("INVENTORY")) {
      category = "OPERATIONS";
    } else if (permission.includes("EQUIPMENT") || permission.includes("MAINTENANCE")) {
      category = "OPERATIONS";
    } else if (permission.includes("INSTRUMENT")) {
      category = "OPERATIONS";
    } else if (permission.includes("3D") || permission.includes("OIL_TANK") || permission.includes("CONTROL")) {
      category = "3D Simulator";
    } else if (permission.includes("INCIDENT") || permission.includes("ALERT")) {
      category = "Incident & Safety";
    } else if (permission.includes("REPORT")) {
      category = "Reports";
    } else if (permission.includes("OFFLINE") || permission.includes("SYNC")) {
      category = "Offline";
    } else if (permission.includes("USER") || permission.includes("ROLE") || permission.includes("AUDIT") || 
               permission.includes("SYSTEM") || permission.includes("THRESHOLD") || permission.includes("SCADA") ||
               permission.includes("DASHBOARD") || permission.includes("LOGS")) {
      category = "SYSTEM";
    }

    if (!grouped[category]) {
      grouped[category] = [];
    }
    
    // Format permission name
    const formattedPermission = formatPermissionName(permission);
    grouped[category].push(formattedPermission);
  });

  // Convert sang array format và sort
  return Object.entries(grouped)
    .map(([name, permissions]) => ({
      name,
      permissions: permissions.sort(),
      isAdmin: false
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

const formatPermissionName = (permission) => {
  return permission
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};
