import React from "react";
import {
  X,
  FileText,
  ArrowRight,
  Droplets,
  Warehouse,
  Gauge,
  Truck,
  Calendar,
  User,
} from "lucide-react";
import { formatDateTime } from "@/utils/FormatDate";
import * as S from "./styles/OilTransaction.styled";

const txTypeConfig = {
  EXTRACTION: { label: "Extraction", color: "#10b981", icon: Droplets },
  INSTRUMENT_TO_WAREHOUSE: { label: "Receive", color: "#f59e0b", icon: Warehouse },
  WAREHOUSE_TO_WAREHOUSE: { label: "Transfer", color: "#3b82f6", icon: Truck },
};

const TransactionDetailModal = ({ transaction, onClose }) => {
  if (!transaction) return null;

  const config = txTypeConfig[transaction.transactionType] || {
    label: transaction.transactionType,
    color: "#6b7280",
    icon: FileText,
  };
  const TypeIcon = config.icon;

  const fromTypeLabel = transaction.fromType === "INSTRUMENT" ? "Instrument" : "Warehouse";
  const toTypeLabel = transaction.toType === "WAREHOUSE" ? "Warehouse" : "—";

  return (
    <S.ModalOverlay onClick={onClose}>
      <S.ModalContent onClick={(e) => e.stopPropagation()}>
        <S.ModalHeader>
          <S.ModalTitle>
            <FileText size={20} />
            Transaction Detail
          </S.ModalTitle>
          <S.ModalClose onClick={onClose}>
            <X size={18} />
          </S.ModalClose>
        </S.ModalHeader>

        <S.ModalBody>
          {/* Transaction ID & Type */}
          <S.DetailSection>
            <S.DetailSectionTitle>Transaction Info</S.DetailSectionTitle>
            <S.DetailGrid>
              <S.DetailItem>
                <S.DetailLabel>Transaction ID</S.DetailLabel>
                <S.DetailValue>
                  <S.CodeBadge>{transaction.transactionId}</S.CodeBadge>
                </S.DetailValue>
              </S.DetailItem>
              <S.DetailItem>
                <S.DetailLabel>Type</S.DetailLabel>
                <S.DetailValue>
                  <S.TransactionTypeBadge $type={transaction.transactionType}>
                    <TypeIcon />
                    {config.label}
                  </S.TransactionTypeBadge>
                </S.DetailValue>
              </S.DetailItem>
              <S.DetailItem>
                <S.DetailLabel>Status</S.DetailLabel>
                <S.DetailValue>
                  <S.StatusBadge $status={transaction.status}>
                    {transaction.status}
                  </S.StatusBadge>
                </S.DetailValue>
              </S.DetailItem>
              <S.DetailItem>
                <S.DetailLabel>Quantity</S.DetailLabel>
                <S.DetailValue>
                  <S.QuantityBadge>
                    {(transaction.quantity || 0).toLocaleString()} <small>Liters</small>
                  </S.QuantityBadge>
                </S.DetailValue>
              </S.DetailItem>
            </S.DetailGrid>
          </S.DetailSection>

          {/* Flow Diagram */}
          <S.DetailSection>
            <S.DetailSectionTitle>Oil Flow</S.DetailSectionTitle>
            <S.FlowDiagram>
              <S.FlowNode>
                <S.FlowNodeIcon $color={config.color}>
                  {transaction.fromType === "INSTRUMENT" ? <Gauge /> : <Warehouse />}
                </S.FlowNodeIcon>
                <S.FlowNodeLabel>
                  {transaction.fromName || "Unknown"}
                </S.FlowNodeLabel>
                <S.FlowNodeSub>{fromTypeLabel}</S.FlowNodeSub>
              </S.FlowNode>

              <S.FlowArrow $color={config.color}>
                <ArrowRight />
                <span>{(transaction.quantity || 0).toLocaleString()} L</span>
              </S.FlowArrow>

              <S.FlowNode>
                <S.FlowNodeIcon $color={config.color}>
                  <Warehouse />
                </S.FlowNodeIcon>
                <S.FlowNodeLabel>
                  {transaction.toName || (transaction.transactionType === "EXTRACTION" ? "Tank" : "Unknown")}
                </S.FlowNodeLabel>
                <S.FlowNodeSub>
                  {transaction.transactionType === "EXTRACTION" ? "Instrument Tank" : toTypeLabel}
                </S.FlowNodeSub>
              </S.FlowNode>
            </S.FlowDiagram>
          </S.DetailSection>

          {/* Details */}
          <S.DetailSection>
            <S.DetailSectionTitle>Details</S.DetailSectionTitle>
            <S.DetailGrid>
              <S.DetailItem>
                <S.DetailLabel>Oil Type</S.DetailLabel>
                <S.DetailValue>{transaction.oilType || "—"}</S.DetailValue>
              </S.DetailItem>
              <S.DetailItem>
                <S.DetailLabel>Transport Method</S.DetailLabel>
                <S.DetailValue>{transaction.transportMethod || "—"}</S.DetailValue>
              </S.DetailItem>
              <S.DetailItem>
                <S.DetailLabel>
                  <Calendar size={12} style={{ display: "inline", marginRight: 4 }} />
                  Created At
                </S.DetailLabel>
                <S.DetailValue>{formatDateTime(transaction.createdAt)}</S.DetailValue>
              </S.DetailItem>
              <S.DetailItem>
                <S.DetailLabel>
                  <Calendar size={12} style={{ display: "inline", marginRight: 4 }} />
                  Updated At
                </S.DetailLabel>
                <S.DetailValue>{formatDateTime(transaction.updatedAt)}</S.DetailValue>
              </S.DetailItem>
              {transaction.note && (
                <S.DetailItem $full>
                  <S.DetailLabel>Note</S.DetailLabel>
                  <S.NoteBox>{transaction.note}</S.NoteBox>
                </S.DetailItem>
              )}
            </S.DetailGrid>
          </S.DetailSection>
        </S.ModalBody>
      </S.ModalContent>
    </S.ModalOverlay>
  );
};

export default TransactionDetailModal;
