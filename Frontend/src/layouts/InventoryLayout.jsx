import React from "react";
import { Outlet } from "react-router-dom";
import InventoryNavbar from "@/pages/Supervisor/Warehouse/InventoryNavbar";
import * as S from "./styles/InventoryLayout.styled";

/**
 * InventoryLayout - Layout wrapper cho Inventory System
 * Hiển thị navigation tabs (Equipment/Oil) ở header
 */
const InventoryLayout = () => {
  return (
    <S.LayoutContainer>
      <S.HeaderSection>
        <InventoryNavbar />
      </S.HeaderSection>
      <S.ContentSection>
        <Outlet />
      </S.ContentSection>
    </S.LayoutContainer>
  );
};

export default InventoryLayout;
