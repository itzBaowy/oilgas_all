import React, { useCallback, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  LayoutList,
  AlertCircle,
  Activity,
  CheckCircle2,
  ClipboardX,
} from "lucide-react";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import StatsGrid from "@/components/dashboard/StatsGrid";
import Spinner from "@/components/common/Spinner";
import { useNotification } from "@/components/common/NotificationStack";
import { MY_TASKS_MESSAGES } from "@/messages/toastConstants";
import { INCIDENT_TYPE_LABELS } from "@/messages/incidentConstants";
import { TASK_TABS } from "@/const/taskConstants";
import {
  useAcknowledgeIncident,
  useGetMyTasks,
  useSubmitRepair,
} from "@/hooks/SupervisorHooks/useIncident";
import { useUserStore } from "@/store/UserStore";

import TaskCard from "./TaskCard";
import TaskDetailsModal from "./TaskDetailsModal";

import * as S from "./styles/MyTaskPage.styled";

const formatRelativeTime = (dateValue) => {
  if (!dateValue) return "just now";

  const timestamp = new Date(dateValue).getTime();
  if (Number.isNaN(timestamp)) return "just now";

  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin} mins ago`;

  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? "s" : ""} ago`;

  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} day${diffDay > 1 ? "s" : ""} ago`;
};

const mapIncidentToTask = (incident) => {
  const typeLabel = INCIDENT_TYPE_LABELS[incident.type] || "Incident";
  return {
    ...incident,
    id: incident.id,
    severity: incident.severity,
    status: incident.status,
    timeAgo: formatRelativeTime(incident.createdAt),
    title: `${typeLabel} - ${incident.instrumentName || incident.instrumentId || "Unknown"}`,
    equipment: incident.instrumentName || incident.instrumentId || "Unknown Instrument",
    description: incident.description,
  };
};

const computeStats = (tasks) => ({
  total: tasks.length,
  open: tasks.filter((t) => t.status === "OPEN").length,
  acknowledged: tasks.filter((t) => t.status === "ACKNOWLEDGED").length,
  pendingVerification: tasks.filter((t) => t.status === "PENDING_VERIFICATION").length,
});

const MyTaskPage = () => {
  const { showWarning, showError } = useNotification();
  const role = useUserStore((state) => state.user?.role);
  const isEngineer = String(role || "").toLowerCase() === "engineer";

  if (!isEngineer) {
    return <Navigate to="/unauthorized" replace />;
  }

  const [activeTab, setActiveTab] = useState("ALL");
  const [selectedTask, setSelectedTask] = useState(null);

  const { data, isLoading, isFetching } = useGetMyTasks({ pageSize: 100 });
  const acknowledgeMutation = useAcknowledgeIncident();
  const submitRepairMutation = useSubmitRepair();

  const tasks = useMemo(() => {
    const items = data?.items || [];
    return items.map(mapIncidentToTask);
  }, [data]);

  const stats = computeStats(tasks);

  const filteredTasks = tasks.filter((task) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "CRITICAL") return task.severity === "CRITICAL";
    return task.status === activeTab;
  });

  const isActionLoading = acknowledgeMutation.isPending || submitRepairMutation.isPending;
  const pageLoading = isLoading || isFetching;

  const handleFixNow = useCallback((task) => {
    setSelectedTask(task);
  }, []);

  const handleCloseModal = useCallback(() => {
    if (isActionLoading) return;
    setSelectedTask(null);
  }, [isActionLoading]);

  const handleAcknowledgeTask = useCallback(
    async (task) => {
      if (!task || task.status !== "OPEN") {
        showWarning("Cannot Acknowledge", "Only OPEN tasks can be acknowledged.");
        return;
      }

      try {
        await acknowledgeMutation.mutateAsync(task.id);
        setSelectedTask(null);
      } catch (error) {
        showError("Acknowledge Failed", error?.response?.data?.message || "Unable to acknowledge this task.");
      }
    },
    [acknowledgeMutation, showError, showWarning]
  );

  const handleSubmitForVerification = useCallback(
    async (payload) => {
      if (!payload.rootCause) {
        showWarning(
          MY_TASKS_MESSAGES.VALIDATION.ROOT_CAUSE_REQUIRED.title,
          MY_TASKS_MESSAGES.VALIDATION.ROOT_CAUSE_REQUIRED.message
        );
        return;
      }

      if (!payload.repairNotes?.trim()) {
        showWarning("Validation Error", "Please add repair notes before submitting.");
        return;
      }

      try {
        await submitRepairMutation.mutateAsync({
          incidentId: payload.taskId,
          rootCause: payload.rootCause,
          repairNotes: payload.repairNotes,
          equipment: payload.equipment,
        });
        setSelectedTask(null);
      } catch (error) {
        showError("Submit Failed", error?.response?.data?.message || "Unable to submit this repair.");
      }
    },
    [showError, showWarning, submitRepairMutation]
  );

  return (
    <S.PageContainer>
      <PageHeader
        title="My"
        highlight="Tasks"
        subtitle={`You have ${stats.total} tasks assigned to you.`}
      />

      <S.StatsWrapper>
        <StatsGrid columns={4} gap="md">
          <StatCard
            variant="compact"
            title="Total Tasks"
            value={stats.total}
            icon={<LayoutList size={18} />}
            iconContainerClassName="bg-blue-500/10 text-blue-400"
          />
          <StatCard
            variant="compact"
            title="Open"
            value={stats.open}
            icon={<AlertCircle size={18} />}
            iconContainerClassName="bg-red-500/10 text-red-400"
          />
          <StatCard
            variant="compact"
            title="Acknowledged"
            value={stats.acknowledged}
            icon={<Activity size={18} />}
            iconContainerClassName="bg-amber-500/10 text-amber-400"
          />
          <StatCard
            variant="compact"
            title="Pending Verification"
            value={stats.pendingVerification}
            icon={<CheckCircle2 size={18} />}
            iconContainerClassName="bg-emerald-500/10 text-emerald-400"
          />
        </StatsGrid>
      </S.StatsWrapper>

      <S.FilterBar>
        <S.TabGroup>
          {TASK_TABS.map((tab) => (
            <S.TabButton
              key={tab.key}
              $active={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </S.TabButton>
          ))}
        </S.TabGroup>
      </S.FilterBar>

      {pageLoading ? (
        <S.LoadingContainer>
          <Spinner />
        </S.LoadingContainer>
      ) : filteredTasks.length === 0 ? (
        <S.EmptyState>
          <ClipboardX />
          <h3>{MY_TASKS_MESSAGES.LIST.EMPTY.title}</h3>
          <p>{MY_TASKS_MESSAGES.LIST.EMPTY.message}</p>
        </S.EmptyState>
      ) : (
        <S.TaskGrid>
          {filteredTasks.map((task, index) => (
            <TaskCard key={task.id} task={task} index={index} onFixNow={handleFixNow} />
          ))}
        </S.TaskGrid>
      )}

      <TaskDetailsModal
        isOpen={!!selectedTask}
        task={selectedTask}
        onClose={handleCloseModal}
        onAcknowledgeTask={handleAcknowledgeTask}
        onSubmitForVerification={handleSubmitForVerification}
        isLoading={isActionLoading}
      />
    </S.PageContainer>
  );
};

export default MyTaskPage;
