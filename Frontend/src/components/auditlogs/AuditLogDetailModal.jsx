import React from "react";
import { FileText } from "lucide-react";
import { formatDateTime } from "@/utils/FormatDate";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import * as S from "./styles/AuditLogDetailModal.styled";

const AuditLogDetailModal = ({ isOpen, onClose, logDetail }) => {
  if (!logDetail) return null;

  const formatJSON = (jsonString) => {
    try {
      return JSON.stringify(JSON.parse(jsonString), null, 2);
    } catch {
      return jsonString || "N/A";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl bg-[#1a1a1a] border-[#2d2d2d] text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <FileText className="w-5 h-5 text-[#8b5cf6]" />
            Audit Log Details
          </DialogTitle>
        </DialogHeader>

        <S.ModalBody>
          {/* Action Information */}
          <S.DetailSection>
            <S.SectionTitle>Action Information</S.SectionTitle>
            <S.DetailGrid>
              <S.DetailLabel>Timestamp:</S.DetailLabel>
              <S.DetailValue $mono>
                {formatDateTime(logDetail.createdAt)}
              </S.DetailValue>

              <S.DetailLabel>Action:</S.DetailLabel>
              <S.DetailValue>
                <S.ActionBadge $action={logDetail.action}>
                  {logDetail.action}
                </S.ActionBadge>
              </S.DetailValue>

              <S.DetailLabel>Description:</S.DetailLabel>
              <S.DetailValue>{logDetail.description}</S.DetailValue>
            </S.DetailGrid>
          </S.DetailSection>

          {/* User Information */}
          <S.DetailSection>
            <S.SectionTitle>User Information</S.SectionTitle>
            <S.DetailGrid>

              <S.DetailLabel>User Name:</S.DetailLabel>
              <S.DetailValue>{logDetail.userName}</S.DetailValue>

              <S.DetailLabel>Email:</S.DetailLabel>
              <S.DetailValue>{logDetail.userEmail}</S.DetailValue>

              <S.DetailLabel>Role:</S.DetailLabel>
              <S.DetailValue>
                <S.RoleBadge>{logDetail.roleName}</S.RoleBadge>
              </S.DetailValue>

              <S.DetailLabel>IP Address:</S.DetailLabel>
              <S.DetailValue $mono>{logDetail.ipAddress}</S.DetailValue>
            </S.DetailGrid>
          </S.DetailSection>

          {/* Entity Information */}
          <S.DetailSection>
            <S.SectionTitle>Entity Information</S.SectionTitle>
            <S.DetailGrid>
              <S.DetailLabel>Entity Type:</S.DetailLabel>
              <S.DetailValue>
                <S.EntityType>{logDetail.entityType}</S.EntityType>
              </S.DetailValue>
              <S.DetailLabel>Entity Name:</S.DetailLabel>
              <S.DetailValue>{logDetail.entityName}</S.DetailValue>
            </S.DetailGrid>
          </S.DetailSection>

          {/* Old Values */}
          {logDetail.oldValues && (
            <S.DetailSection>
              <S.SectionTitle>Old Values</S.SectionTitle>
              <S.CodeBlock>
                {formatJSON(logDetail.oldValues)}
              </S.CodeBlock>
            </S.DetailSection>
          )}

          {/* New Values */}
          {logDetail.newValues && (
            <S.DetailSection>
              <S.SectionTitle>New Values</S.SectionTitle>
              <S.CodeBlock>
                {formatJSON(logDetail.newValues)}
              </S.CodeBlock>
            </S.DetailSection>
          )}

          {/* Metadata */}
          {logDetail.metadata && (
            <S.DetailSection>
              <S.SectionTitle>Additional Metadata</S.SectionTitle>
              <S.CodeBlock>
                {formatJSON(logDetail.metadata)}
              </S.CodeBlock>
            </S.DetailSection>
          )}
        </S.ModalBody>

        <S.ModalFooter>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </S.ModalFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AuditLogDetailModal;
