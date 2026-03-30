import React from "react";
import { X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/common/FilterSelect";
import * as S from "./styles/AuditLogFilters.styled";

const AuditLogFilters = ({
  tempFilters,
  onFilterChange,
  onApply,
  onClear,
  actions = [],
  entityTypes = [],
  roles = [],
  isRefreshing = false,
}) => {
  return (
    <S.FiltersSection>
      <S.FilterGroup style={{ flex: 2 }}>
        <S.FilterLabel>User Email</S.FilterLabel>
        <S.FilterInput
          type="text"
          placeholder="Search by email..."
          value={tempFilters.userEmail}
          onChange={(e) => onFilterChange("userEmail", e.target.value)}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Action</S.FilterLabel>
        <FilterSelect
          value={tempFilters.action}
          onValueChange={(value) => onFilterChange("action", value)}
          placeholder="All Actions"
          options={actions.map((action) => ({ value: action, label: action }))}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Entity Type</S.FilterLabel>
        <FilterSelect
          value={tempFilters.entityType}
          onValueChange={(value) => onFilterChange("entityType", value)}
          placeholder="All Entity Types"
          options={entityTypes.map((type) => ({ value: type, label: type }))}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Role</S.FilterLabel>
        <FilterSelect
          value={tempFilters.roleName}
          onValueChange={(value) => onFilterChange("roleName", value)}
          placeholder="All Roles"
          options={roles.map((role) => ({ value: role, label: role }))}
        />
      </S.FilterGroup>

      <S.FilterGroup style={{ flex: "none" }}>
        <S.FilterLabel>&nbsp;</S.FilterLabel>
        <S.FilterActions>
          <Button variant="success" onClick={onClear}>
            <X size={16} />
            Clear
          </Button>
          <Button variant="info" onClick={onApply} disabled={isRefreshing}>
            <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
            {isRefreshing ? "Loading..." : "Apply"}
          </Button>
        </S.FilterActions>
      </S.FilterGroup>
    </S.FiltersSection>
  );
};

export default AuditLogFilters;
