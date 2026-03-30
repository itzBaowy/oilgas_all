import { useState } from "react";
import {
  Save,
  RotateCcw,
  RefreshCw,
  Eraser,
  AlertTriangle,
  Thermometer,
  Gauge,
  Loader2,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/common/PageHeader";
import { useUserStore } from "@/store/UserStore";
import {
  useGetThreshold,
  useUpdateThreshold,
  useResetThreshold,
} from "@/hooks/AdminHooks/useThreshold";
import {
  hasPermission,
  INCIDENT_PERMISSIONS,
} from "@/messages/incidentConstants";
import { THRESHOLD_MESSAGES } from "@/messages/toastConstants";
import { useConfirmModal } from "@/hooks/useModal";
import { ConfirmModal } from "@/components/ui/Modal";
import {
  Container,
  AccessDenied,
  ErrorContainer,
  LoadingContainer,
  ConfigGrid,
  ConfigCard,
  CardHeader,
  CardIcon,
  CardTitle,
  CardTitleText,
  CardSubtitle,
  CardBody,
  FormGroup,
  Label,
  InputWrapper,
  Input,
  Unit,
  HelpText,
  ChangeIndicator,
} from "./styles/IncidentThresholds.styled";

const IncidentThresholds = () => {
  const user = useUserStore((state) => state.user);
  const userPermissions = user?.permissions || [];

  const DEFAULT_CONFIGS = {
    pressureLimit: 120,
    tempLimit: 90,
    autoRefreshInterval: 30000,
    alertSoundEnabled: true,
    criticalAlertThreshold: 3,
  };

  // Custom hooks
  const { data: serverConfigs, isLoading, isError, error } = useGetThreshold();
  const updateMutation = useUpdateThreshold();
  const resetMutation = useResetThreshold();

  // Server data là "original" — draft chỉ track các field user đã chỉnh
  const originalConfigs = serverConfigs ?? DEFAULT_CONFIGS;
  const [draft, setDraft] = useState(null); // null = chưa chỉnh gì

  // configs hiện tại: nếu có draft thì dùng draft, không thì dùng server data
  const configs = draft ?? originalConfigs;

  // Confirm modal cho nút Reload (reset về defaults trên server)
  const resetModal = useConfirmModal();

  const canConfigureThresholds = hasPermission(
    userPermissions,
    INCIDENT_PERMISSIONS.CONFIGURE_INCIDENT_THRESHOLDS,
  );
  const isSaving = updateMutation.isPending || resetMutation.isPending;
  const errorMessage = error?.response?.data?.message || error?.message || "Please try again later or contact support.";

  const handleInputChange = (key, value) => {
    setDraft((prev) => ({
      ...(prev ?? originalConfigs),
      [key]: value,
    }));
  };

  const handleSave = () => {
    updateMutation.mutate(configs, {
      onSuccess: () => {
        setDraft(null); // Clear draft — query sẽ refetch, originalConfigs tự cập nhật
      },
    });
  };

  // Clear: xóa draft local, quay về giá trị đã save gần nhất (không gọi API)
  const handleClear = () => {
    setDraft(null);
  };

  // Reload: gọi API reset về factory defaults trên server (cần confirm)
  const handleReloadClick = () => {
    resetModal.open(null, async () => {
      resetMutation.mutate(undefined, {
        onSuccess: () => {
          setDraft(null); // Clear draft — query refetch sẽ load defaults mới
        },
      });
    });
  };

  const hasChanges = () => {
    if (!draft) return false;
    return JSON.stringify(draft) !== JSON.stringify(originalConfigs);
  };

  const isFieldChanged = (key) => {
    if (!draft) return false;
    return draft[key] !== originalConfigs[key];
  };

  // Access control: permission based
  if (!canConfigureThresholds) {
    return (
      <Container>
        <PageHeader
          title="Incident"
          highlight="Thresholds"
          subtitle="System Configuration"
        />

        <AccessDenied>
          <AlertTriangle size={64} />
          <h3>Access Restricted</h3>
          <p>
            You do not have permission to configure incident thresholds.
            Contact your administrator if you need access.
          </p>
          <p style={{ marginTop: "16px", fontSize: "13px" }}>
            Your role: <strong>{user?.role}</strong>
          </p>
        </AccessDenied>
      </Container>
    );
  }

  if (isLoading) {
    return (
      <Container>
        <LoadingContainer>
          <Loader2 size={48} className="animate-spin" style={{ color: "#64748b" }} />
          <p>Loading configuration...</p>
        </LoadingContainer>
      </Container>
    );
  }

  // Error guard clause
  if (isError) {
    return (
      <Container>
        <PageHeader
          title="Incident"
          highlight="Thresholds"
          subtitle="System Configuration • Admin only"
        />

        <ErrorContainer>
          <AlertTriangle size={64} />
          <h3>Configuration Load Failed</h3>
          <p>
            Cannot load system configuration. Backend may be offline or unreachable.
          </p>
          <p style={{ marginTop: "8px", fontSize: "13px", color: "#64748b" }}>
            {errorMessage || "Please try again later or contact support."}
          </p>
          <Button 
            variant="outline" 
            style={{ marginTop: "24px" }}
            onClick={() => window.location.reload()}
          >
            <RotateCcw size={16} />
            Retry
          </Button>
        </ErrorContainer>
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        title="Incident"
        highlight="Thresholds"
        subtitle="Configure alert triggering parameters"
        actions={
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
            <Button
              variant="outline"
              onClick={handleReloadClick}
              disabled={isSaving}
              title="Reset all settings to factory defaults (server-side)"
            >
              <RefreshCw size={16} />
              Reload Defaults
            </Button>
            <Button
              variant="outline"
              onClick={handleClear}
              disabled={!hasChanges() || isSaving}
              title="Discard unsaved changes"
            >
              <Eraser size={16} />
              Clear
            </Button>
            <Button
              variant="default"
              onClick={handleSave}
              disabled={!hasChanges() || isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        }
      />

      <ConfigGrid style={{ gap: '24px' }}>
        {/* Pressure Threshold Card */}
        <ConfigCard>
          <CardHeader $bg="linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)">
            <CardIcon>
              <Gauge size={24} />
            </CardIcon>
            <CardTitle>
              <CardTitleText>Pressure Threshold</CardTitleText>
              <CardSubtitle>Maximum safe pressure limit</CardSubtitle>
            </CardTitle>
          </CardHeader>
          <CardBody>
            <FormGroup>
              <Label>
                Pressure Limit
                {isFieldChanged("pressureLimit") && (
                  <ChangeIndicator>Modified</ChangeIndicator>
                )}
              </Label>
              <InputWrapper>
                <Input
                  type="number"
                  value={configs.pressureLimit}
                  onChange={(e) =>
                    handleInputChange("pressureLimit", parseInt(e.target.value) || 0)
                  }
                  $unit
                  $changed={isFieldChanged("pressureLimit")}
                />
                <Unit>psi</Unit>
              </InputWrapper>
              <HelpText>
                <Info size={12} />
                Alert triggers when reading exceeds this value
              </HelpText>
            </FormGroup>
          </CardBody>
        </ConfigCard>

        {/* Temperature Threshold Card */}
        <ConfigCard>
          <CardHeader $bg="linear-gradient(135deg, #ef4444 0%, #dc2626 100%)">
            <CardIcon>
              <Thermometer size={24} />
            </CardIcon>
            <CardTitle>
              <CardTitleText>Temperature Threshold</CardTitleText>
              <CardSubtitle>Maximum safe temperature limit</CardSubtitle>
            </CardTitle>
          </CardHeader>
          <CardBody>
            <FormGroup>
              <Label>
                Temperature Limit
                {isFieldChanged("tempLimit") && (
                  <ChangeIndicator>Modified</ChangeIndicator>
                )}
              </Label>
              <InputWrapper>
                <Input
                  type="number"
                  value={configs.tempLimit}
                  onChange={(e) =>
                    handleInputChange("tempLimit", parseInt(e.target.value) || 0)
                  }
                  $unit
                  $changed={isFieldChanged("tempLimit")}
                />
                <Unit>°C</Unit>
              </InputWrapper>
              <HelpText>
                <Info size={12} />
                Alert triggers when reading exceeds this value
              </HelpText>
            </FormGroup>
          </CardBody>
        </ConfigCard>
      </ConfigGrid>

      {/* Confirm Modal cho Reload Defaults */}
      <ConfirmModal
        isOpen={resetModal.isOpen}
        onClose={resetModal.close}
        onConfirm={resetModal.confirm}
        isLoading={resetModal.isLoading}
        {...THRESHOLD_MESSAGES.RESET.CONFIRM}
      />
    </Container>
  );
};

export default IncidentThresholds;
