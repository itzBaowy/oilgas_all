import React from "react";
import {
  PanelHeader,
  PanelTitle,
  MeshInfoContainer,
  Section,
  SectionTitle,
  InstrumentCard,
  InstrumentName,
  InstrumentDetail,
  StatusBadge,
  InfoRow,
  InfoLabel,
  InfoValue,
  TipBox,
  EmptyState,
  EmptyStateIcon,
  EmptyStateText
} from "./styles/3DModel.styled";

export function MeshInfoPanel({ instrumentData, meshInfo }) {
  return (
    <>
      <PanelHeader>
        <PanelTitle>Equipment Details</PanelTitle>
      </PanelHeader>

      <MeshInfoContainer>
        {/* Instrument Information Section */}
        <Section>
          <SectionTitle>Instrument Information</SectionTitle>
          {instrumentData ? (
            <InstrumentCard>
              <InstrumentName>{instrumentData.name || "Oil Rig"}</InstrumentName>
              <InstrumentDetail>
                <strong>ID:</strong>
                <span>{instrumentData.instrumentId || "N/A"}</span>
              </InstrumentDetail>
              <InstrumentDetail>
                <strong>Type:</strong>
                <span>{instrumentData.type || "N/A"}</span>
              </InstrumentDetail>
              <InstrumentDetail>
                <strong>Status:</strong>
                <StatusBadge $status={instrumentData.status}>
                  {instrumentData.status || "N/A"}
                </StatusBadge>
              </InstrumentDetail>
              <InstrumentDetail>
                <strong>Location:</strong>
                <span>{instrumentData.location || "N/A"}</span>
              </InstrumentDetail>
              {instrumentData.manufacturer && (
                <InstrumentDetail>
                  <strong>Manufacturer:</strong>
                  <span>
                    {instrumentData.manufacturer}
                    {instrumentData.model && ` - ${instrumentData.model}`}
                  </span>
                </InstrumentDetail>
              )}
            </InstrumentCard>
          ) : (
            <InstrumentCard>
              <InstrumentName>Oil Rig 3D Model</InstrumentName>
              <InstrumentDetail>
                <span>No instrument data available</span>
              </InstrumentDetail>
            </InstrumentCard>
          )}
        </Section>

        {/* Mesh Component Section */}
        <Section>
          <SectionTitle>🔧 Selected Component</SectionTitle>
          {meshInfo ? (
            <>
              <InstrumentCard>
                {meshInfo.displayName && (
                  <InstrumentName>{meshInfo.displayName}</InstrumentName>
                )}
                
                {/* Equipment Information from Database */}
                {meshInfo.equipment && (
                  <>
                    <InfoRow>
                      <InfoLabel>Equipment ID:</InfoLabel>
                      <InfoValue>{meshInfo.equipment.equipmentId}</InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Name:</InfoLabel>
                      <InfoValue>{meshInfo.equipment.name}</InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Serial Number:</InfoLabel>
                      <InfoValue>{meshInfo.equipment.serialNumber}</InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Type:</InfoLabel>
                      <InfoValue>{meshInfo.equipment.type}</InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Status:</InfoLabel>
                      <StatusBadge $status={meshInfo.equipment.status}>
                        {meshInfo.equipment.status}
                      </StatusBadge>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Model:</InfoLabel>
                      <InfoValue>{meshInfo.equipment.model}</InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Location:</InfoLabel>
                      <InfoValue>{meshInfo.equipment.location}</InfoValue>
                    </InfoRow>
                    {meshInfo.equipment.manufacturer && (
                      <InfoRow>
                        <InfoLabel>Manufacturer:</InfoLabel>
                        <InfoValue>{meshInfo.equipment.manufacturer}</InfoValue>
                      </InfoRow>
                    )}
                    <InfoRow>
                      <InfoLabel>Install Date:</InfoLabel>
                      <InfoValue>{new Date(meshInfo.equipment.installDate).toLocaleDateString()}</InfoValue>
                    </InfoRow>
                    {meshInfo.equipment.quantity && (
                      <InfoRow>
                        <InfoLabel>Quantity:</InfoLabel>
                        <InfoValue>{meshInfo.equipment.quantity}</InfoValue>
                      </InfoRow>
                    )}
                  </>
                )}
              </InstrumentCard>
            </>
          ) : (
            <EmptyState>
              <EmptyStateIcon>👆</EmptyStateIcon>
              <EmptyStateText>
                Click on any component in the 3D model to view its detailed information
              </EmptyStateText>
            </EmptyState>
          )}
        </Section>
      </MeshInfoContainer>
    </>
  );
}
