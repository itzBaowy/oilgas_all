import { useState } from "react";
import {
  MessageSquare,
  RefreshCw,
  CheckCircle2,
  Clock,
  Loader2,
  AlertTriangle,
  UserPlus,
  List,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUserStore } from "@/store/UserStore";
import {
  useGetIncidents,
  useRespondToIncidentV2,
  useAssignEngineerToIncident,
} from "@/hooks/SupervisorHooks/useIncident";
import {
  hasAnyPermission,
  INCIDENT_PERMISSIONS,
  INCIDENT_STATUS,
  INCIDENT_TYPE_LABELS,
  canRespond,
} from "@/messages/incidentConstants";
import { formatDateTime } from "@/utils/FormatDate";
import { IncidentStatusBadge, IncidentSeverityBadge } from "./IncidentStatusBadge";
import IncidentResponseModal from "./IncidentResponseModal";
import AssignEngineerToIncidentModal from "./AssignEngineerToIncidentModal";
import PageHeader from "@/components/common/PageHeader";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";

import {
  Container,
  AccessDenied,
  FilterBar,
  FilterButton,
  Badge,
  InstrumentCell,
  InstrumentName,
  InstrumentId,
  ActionCell,
} from "./styles/shared.styled";

const ActionApprovalPage = () => {
  const user = useUserStore((state) => state.user);
  const userPermissions = user?.permissions || [];
  const userRole = String(user?.role || "").toLowerCase();
  const isSupervisorRole = userRole === "supervisor";

  const [selectedIncident, setSelectedIncident]       = useState(null);
  const [isResponseModalOpen, setIsResponseModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen]     = useState(false);
  const [assignTarget, setAssignTarget]               = useState(null);
  const [statusFilter, setStatusFilter]               = useState("pending");

  const { data, isLoading, isFetching, refetch } = useGetIncidents({ pageSize: 50 });
  const respondMutation = useRespondToIncidentV2();
  const assignMutation  = useAssignEngineerToIncident();

  const canAccessActionApproval = hasAnyPermission(userPermissions, [
    INCIDENT_PERMISSIONS.RESPOND_INCIDENT,
    INCIDENT_PERMISSIONS.HANDLE_INCIDENT,
  ]);

  const allIncidents = data?.items || [];
  const filteredIncidents = allIncidents.filter((inc) => {
    if (statusFilter === "pending")     return [INCIDENT_STATUS.OPEN, INCIDENT_STATUS.ACKNOWLEDGED].includes(inc.status);
    if (statusFilter === "pending_verification") {
      return [INCIDENT_STATUS.PENDING_VERIFICATION, INCIDENT_STATUS.IN_PROGRESS].includes(inc.status);
    }
    return true;
  });

  const pendingCount    = allIncidents.filter((inc) => [INCIDENT_STATUS.OPEN, INCIDENT_STATUS.ACKNOWLEDGED].includes(inc.status)).length;
  const pendingVerificationCount = allIncidents.filter((inc) =>
    [INCIDENT_STATUS.PENDING_VERIFICATION, INCIDENT_STATUS.IN_PROGRESS].includes(inc.status)
  ).length;

  const handleRespond        = (incident) => { setSelectedIncident(incident); setIsResponseModalOpen(true); };
  const handleResponseSubmit = async (payload) => {
    await respondMutation.mutateAsync({ ...payload, currentStatus: selectedIncident?.status });
    setIsResponseModalOpen(false);
    setSelectedIncident(null);
  };
  const handleOpenAssign   = (incident) => { setAssignTarget(incident); setIsAssignModalOpen(true); };
  const handleAssignSubmit = async (payload) => {
    await assignMutation.mutateAsync(payload);
    setIsAssignModalOpen(false);
    setAssignTarget(null);
  };

  // ── Columns với width cố định ──────────────────────────────────
  const columns = [
    {
      key: "incidentId",
      label: "Incident ID",
      width: "10%",
      render: (val) => (
        <span style={{ fontFamily: "monospace", color: "#60a5fa" }}>{val}</span>
      ),
    },
    {
      key: "instrumentName",
      label: "Instrument",
      width: "16%",
      render: (_, row) => (
        <InstrumentCell>
          <InstrumentName>{row?.instrumentName}</InstrumentName>
          <InstrumentId>{row?.instrumentId}</InstrumentId>
        </InstrumentCell>
      ),
    },
    {
      key: "type",
      label: "Type",
      width: "14%",
      render: (val) => INCIDENT_TYPE_LABELS[val] || val,
    },
    {
      key: "severity",
      label: "Severity",
      width: "11%",
      render: (val) => <IncidentSeverityBadge severity={val} />,
    },
    {
      key: "status",
      label: "Status",
      width: "9%",
      render: (val) => <IncidentStatusBadge status={val} />,
    },
    {
      key: "acknowledgedByName",
      label: "Assigned To",
      width: "13%",
      render: (val) =>
        val ? (
          <span style={{ color: "#60a5fa", fontSize: "13px" }}>{val}</span>
        ) : (
          <span style={{ color: "#f59e0b", fontSize: "13px", fontStyle: "italic" }}>Unassigned</span>
        ),
    },
    {
      key: "createdAt",
      label: "Created",
      width: "13%",
      render: (val) => formatDateTime(val),
    },
    {
      key: "actions",
      label: "Action",
      width: "14%",
      render: (_, row) => (
        <ActionCell>
          {canRespond(userPermissions, row?.status) && (
            <Button variant="success" size="sm" onClick={() => handleRespond(row)}>
              <MessageSquare size={14} /> Respond
            </Button>
          )}
          {row?.status === INCIDENT_STATUS.OPEN && !row?.acknowledgedById && (
            <Button variant="outline" size="sm" onClick={() => handleOpenAssign(row)}>
              <UserPlus size={14} /> Assign
            </Button>
          )}
          {row?.status === INCIDENT_STATUS.RESOLVED && (
            <Button variant="ghost" size="sm" disabled>
              <CheckCircle2 size={14} /> Resolved
            </Button>
          )}
        </ActionCell>
      ),
    },
  ];

  // ── Toolbar ────────────────────────────────────────────────────
  const toolbar = (
    <FilterBar>
      <FilterButton $active={statusFilter === "pending"} onClick={() => setStatusFilter("pending")}>
        <Clock size={14} />
        Pending Response
        <Badge $active={statusFilter === "pending"}>{pendingCount}</Badge>
      </FilterButton>
      <FilterButton
        $active={statusFilter === "pending_verification"}
        onClick={() => setStatusFilter("pending_verification")}
      >
        <Loader2 size={14} />
        Pending Verification
        <Badge $active={statusFilter === "pending_verification"}>{pendingVerificationCount}</Badge>
      </FilterButton>
      <FilterButton $active={statusFilter === "all"} onClick={() => setStatusFilter("all")}>
        <List size={14} />
        Show All
      </FilterButton>
    </FilterBar>
  );

  if (!isSupervisorRole || !canAccessActionApproval) {
    return (
      <Container>
        <PageHeader title="Action" highlight="Approval" subtitle="Incident Response Management" />
        <AccessDenied>
          <AlertTriangle size={64} />
          <h3>Access Restricted</h3>
          <p>
            {!isSupervisorRole
              ? "This page is exclusively for Supervisors."
              : "You do not have permission to respond to incidents."}
          </p>
          <p className="mt-4 text-xs">Your role: <strong>{user?.role}</strong></p>
        </AccessDenied>
      </Container>
    );
  }

  return (
    <Container style={{ overflow: "visible" }}>
      <PageHeader
        title="Action"
        highlight="Approval"
        subtitle="Record actions taken and resolve incidents"
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </Button>
        }
      />

      <CardContainerReponsive
        columns={columns}
        data={filteredIncidents}
        header={toolbar}
        keyField="id"
        loading={isLoading}
        emptyText={
          statusFilter === "pending"     ? "No incidents pending response"      :
          statusFilter === "pending_verification" ? "No incidents pending verification" :
          "No incidents found"
        }
      />

      <IncidentResponseModal
        isOpen={isResponseModalOpen}
        onClose={() => { setIsResponseModalOpen(false); setSelectedIncident(null); }}
        incident={selectedIncident}
        onSubmit={handleResponseSubmit}
        isLoading={respondMutation.isPending}
      />
      <AssignEngineerToIncidentModal
        isOpen={isAssignModalOpen}
        onClose={() => { setIsAssignModalOpen(false); setAssignTarget(null); }}
        incident={assignTarget}
        onAssign={handleAssignSubmit}
        isLoading={assignMutation.isPending}
      />
    </Container>
  );
};

export default ActionApprovalPage;