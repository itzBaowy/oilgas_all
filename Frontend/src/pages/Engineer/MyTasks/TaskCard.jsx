import React from "react";
import { Clock, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSeverityIcon, getStatusIcon, formatTimeAgo } from "@/utils/taskFormatters";
import * as S from "./styles/TaskCard.styled";

const TaskCard = ({ task, index = 0, onFixNow }) => {
  if (!task) return null;

  const {
    severity = "WARNING",
    status = "OPEN",
    timeAgo,
    title,
    equipment,
    description,
  } = task;

  const getActionLabel = (taskStatus) => {
    switch (taskStatus) {
      case "OPEN":
        return "Acknowledge";
      case "ACKNOWLEDGED":
        return "Submit Repair";
      case "PENDING_VERIFICATION":
        return "Waiting Verification";
      case "RESOLVED":
        return "View Result";
      default:
        return "View Detail";
    }
  };

  return (
    <S.CardWrapper $index={index}>
      {/* Top Row — badges + time */}
      <S.CardTopRow>
        <S.BadgeGroup>
          <S.SeverityBadge $severity={severity}>
            {getSeverityIcon(severity)}
            {severity}
          </S.SeverityBadge>
          <S.StatusBadge $status={status}>
            {getStatusIcon(status)}
            {status.replace(/_/g, " ")}
          </S.StatusBadge>
        </S.BadgeGroup>
        <S.TimeAgo>
          <Clock size={13} />
          {formatTimeAgo(timeAgo)}
        </S.TimeAgo>
      </S.CardTopRow>

      {/* Body */}
      <S.CardBody>
        <S.CardTitle>{title}</S.CardTitle>
        {equipment && (
          <S.EquipmentRow>
            <Settings size={13} />
            {equipment}
          </S.EquipmentRow>
        )}
        {description && (
          <S.DescriptionText>{description}</S.DescriptionText>
        )}
      </S.CardBody>

      {/* Footer */}
      <S.CardFooter>
        <Button
          variant="warning"
          size="sm"
          onClick={() => onFixNow && onFixNow(task)}
        >
          {getActionLabel(status)}
        </Button>
      </S.CardFooter>
    </S.CardWrapper>
  );
};

export default TaskCard;
