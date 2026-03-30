import { useFormik } from "formik";
import { X, AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { manualReportSchema } from "@/validation/IncidentValidation";
import { INCIDENT_TYPE, INCIDENT_SEVERITY, INCIDENT_TYPE_LABELS } from "@/messages/incidentConstants";
import {
  Overlay,
  ModalContainer,
  ModalHeader,
  ModalTitle,
  CloseButton,
  ModalBody,
  ModalFooter,
  InfoCard,
  InfoRow,
  InfoLabel,
  InfoValue,
  FormGroup,
  Label,
  TextArea,
  Select,
  ErrorText,
  CharCount,
} from "../Supervisor/Incident/styles/Modal.styled";

const ManualReportModal = ({ isOpen, onClose, instrument, onSubmit, isLoading }) => {
  const formik = useFormik({
    initialValues: {
      type: "",
      severity: INCIDENT_SEVERITY.WARNING,
      description: "",
    },
    validationSchema: manualReportSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      if (!instrument) return;
      onSubmit({
        instrumentId: instrument.instrumentId,
        instrumentName: instrument.name,
        ...values,
      });
    },
  });

  if (!isOpen || !instrument) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose();
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      formik.resetForm();
      onClose();
    }
  };

  return (
    <Overlay onClick={handleOverlayClick}>
      <ModalContainer $maxWidth="520px">
        <ModalHeader>
          <ModalTitle>
            <AlertTriangle size={20} color="#f59e0b" />
            Report Fault
          </ModalTitle>
          <CloseButton onClick={handleClose} disabled={isLoading}>
            <X size={20} />
          </CloseButton>
        </ModalHeader>

        <ModalBody>
          <InfoCard $mb="24px">
            <InfoRow>
              <InfoLabel>Instrument Code</InfoLabel>
              <InfoValue>{instrument.instrumentId}</InfoValue>
            </InfoRow>
            <InfoRow>
              <InfoLabel>Instrument Name</InfoLabel>
              <InfoValue>{instrument.name}</InfoValue>
            </InfoRow>
            <InfoRow>
              <InfoLabel>Current Status</InfoLabel>
              <InfoValue>{instrument.status}</InfoValue>
            </InfoRow>
          </InfoCard>

          <form onSubmit={formik.handleSubmit}>
            <FormGroup>
              <Label>Incident Type *</Label>
              <Select
                name="type"
                value={formik.values.type}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                $error={formik.touched.type && formik.errors.type}
              >
                <option value="">Select incident type...</option>
                {Object.entries(INCIDENT_TYPE).map(([key, value]) => (
                  <option key={key} value={value}>
                    {INCIDENT_TYPE_LABELS[value] || value}
                  </option>
                ))}
              </Select>
              {formik.touched.type && formik.errors.type && (
                <ErrorText>{formik.errors.type}</ErrorText>
              )}
            </FormGroup>

            <FormGroup>
              <Label>Severity *</Label>
              <Select
                name="severity"
                value={formik.values.severity}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                $error={formik.touched.severity && formik.errors.severity}
              >
                {Object.entries(INCIDENT_SEVERITY).map(([key, value]) => (
                  <option key={key} value={value}>
                    {value}
                  </option>
                ))}
              </Select>
              {formik.touched.severity && formik.errors.severity && (
                <ErrorText>{formik.errors.severity}</ErrorText>
              )}
            </FormGroup>

            <FormGroup>
              <Label>Description *</Label>
              <TextArea
                name="description"
                placeholder="Describe the fault in detail (minimum 10 characters)..."
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                $error={formik.touched.description && formik.errors.description}
              />
              <CharCount>
                {formik.values.description.length} / 500
              </CharCount>
              {formik.touched.description && formik.errors.description && (
                <ErrorText>{formik.errors.description}</ErrorText>
              )}
            </FormGroup>
          </form>
        </ModalBody>

        <ModalFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={formik.handleSubmit}
            disabled={isLoading || !formik.isValid || !formik.dirty}
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <AlertTriangle size={16} />
                Report Fault
              </>
            )}
          </Button>
        </ModalFooter>
      </ModalContainer>
    </Overlay>
  );
};

export default ManualReportModal;
