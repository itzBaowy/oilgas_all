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
import * as S from "../apilogs/styles/ApiLogDetailModal.styled";

const ApiLogDetailModal = ({ isOpen, onClose, logDetail }) => {
  if (!logDetail) return null;

  const formatJSON = (jsonString) => {
    try {
      return JSON.stringify(JSON.parse(jsonString), null, 2);
    } catch {
      return jsonString;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl bg-[#1a1a1a] border-[#2d2d2d] text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <FileText className="w-5 h-5 text-[#f59e0b]" />
            Audit Log Details
          </DialogTitle>
        </DialogHeader>

        <S.ModalBody>
          {/* Request Information */}
          <S.DetailSection>
            <S.SectionTitle>Request Information</S.SectionTitle>
            <S.DetailGrid>
              <S.DetailLabel>Timestamp:</S.DetailLabel>
              <S.DetailValue $mono>
                {formatDateTime(logDetail.createdAt)}
              </S.DetailValue>

              <S.DetailLabel>Method:</S.DetailLabel>
              <S.DetailValue>
                <S.Method $method={logDetail.method}>
                  {logDetail.method}
                </S.Method>
              </S.DetailValue>

              <S.DetailLabel>Path:</S.DetailLabel>
              <S.DetailValue $mono>{logDetail.path}</S.DetailValue>

              <S.DetailLabel>Status Code:</S.DetailLabel>
              <S.DetailValue>
                <S.StatusBadge $status={logDetail.statusCode}>
                  {logDetail.statusCode}
                </S.StatusBadge>
              </S.DetailValue>

              <S.DetailLabel>Response Time:</S.DetailLabel>
              <S.DetailValue>
                <S.ResponseTime $time={logDetail.responseTime}>
                  {logDetail.responseTime}ms
                </S.ResponseTime>
              </S.DetailValue>
            </S.DetailGrid>
          </S.DetailSection>

          {/* User Information */}
          <S.DetailSection>
            <S.SectionTitle>User Information</S.SectionTitle>
            <S.DetailGrid>
              <S.DetailLabel>User ID:</S.DetailLabel>
              <S.DetailValue $mono>
                {logDetail.userId || "Anonymous"}
              </S.DetailValue>

              <S.DetailLabel>Email:</S.DetailLabel>
              <S.DetailValue>{logDetail.userEmail || "N/A"}</S.DetailValue>

              <S.DetailLabel>IP Address:</S.DetailLabel>
              <S.DetailValue $mono>{logDetail.ipAddress}</S.DetailValue>
            </S.DetailGrid>
          </S.DetailSection>

          {/* User Agent */}
          <S.DetailSection>
            <S.SectionTitle>User Agent</S.SectionTitle>
            <S.CodeBlock>{logDetail.userAgent || "N/A"}</S.CodeBlock>
          </S.DetailSection>

          {/* Request Body */}
          {logDetail.requestBody && (
            <S.DetailSection>
              <S.SectionTitle>Request Body</S.SectionTitle>
              <S.CodeBlock>
                {formatJSON(logDetail.requestBody)}
              </S.CodeBlock>
            </S.DetailSection>
          )}

          {/* Error Message */}
          {logDetail.errorMessage && (
            <S.DetailSection>
              <S.SectionTitle>Error Message</S.SectionTitle>
              <S.ErrorBlock>{logDetail.errorMessage}</S.ErrorBlock>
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

export default ApiLogDetailModal;