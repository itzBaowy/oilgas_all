import React from "react";
import { X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/common/FilterSelect";
import * as S from "./styles/ApiLogFilters.styled";

const ApiLogFilters = ({
  tempFilters,
  onFilterChange,
  onApply,
  onClear,
  methods = [],
  statusCodes = [],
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
        <S.FilterLabel>HTTP Method</S.FilterLabel>
        <FilterSelect
          value={tempFilters.method}
          onValueChange={(value) => onFilterChange("method", value)}
          placeholder="All Methods"
          options={methods.map((method) => ({ value: method, label: method }))}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Status Code</S.FilterLabel>
        <FilterSelect
          value={tempFilters.statusCode}
          onValueChange={(value) => onFilterChange("statusCode", value)}
          placeholder="All Status Codes"
          options={statusCodes.map((code) => ({ value: code, label: code }))}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>IP Address</S.FilterLabel>
        <S.FilterInput
          type="text"
          placeholder="Filter by IP..."
          value={tempFilters.ipAddress}
          onChange={(e) => onFilterChange("ipAddress", e.target.value)}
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

export default ApiLogFilters;