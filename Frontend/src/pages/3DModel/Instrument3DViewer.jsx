import React, { useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { OilRigViewer } from "./OilRigViewer";
import { MeshInfoPanel } from "./MeshInfoPanel";
import { Button } from "@/components/ui/button";
import {
  ViewerContainer,
  LeftPane,
  RightPane,
  Header,
  BackButtonWrapper,
  TitleCard,
  Title,
  Subtitle,
  Spacer,
  LoadingOverlay,
  LoadingCard,
  LoadingSpinner,
  LoadingText
} from "./styles/3DModel.styled";

const Instrument3DViewer = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const instrumentData = location.state?.instrument;

  const [selectedMeshInfo, setSelectedMeshInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCameraInteracting, setIsCameraInteracting] = useState(false);
  const oilRigPosition = [1125, 1965, -278];

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <ViewerContainer>
      <LeftPane>
        <Header>
          <BackButtonWrapper>
            <Button
              variant="outline"
              onClick={handleBack}
              style={{
                backgroundColor: "rgba(30, 41, 59, 0.9)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(59, 130, 246, 0.3)",
                color: "white",
                gap: "8px"
              }}
            >
              <ArrowLeft size={18} />
              Back to Instruments
            </Button>
          </BackButtonWrapper>

          <TitleCard>
            <Title>
              🛢️ {instrumentData?.name || "Oil Rig"} - 3D Model
            </Title>
            {instrumentData && (
              <Subtitle>
                {instrumentData.instrumentId} • {instrumentData.location}
              </Subtitle>
            )}
          </TitleCard>

          <Spacer />
        </Header>

        {isLoading && (
          <LoadingOverlay>
            <LoadingCard>
              <LoadingSpinner />
              <LoadingText>Loading 3D Model...</LoadingText>
            </LoadingCard>
          </LoadingOverlay>
        )}

        <Canvas
          camera={{
            position: oilRigPosition,
            fov: 75,
            near: 0.1,
            far: 10000
          }}
          style={{
            background: "linear-gradient(135deg, #1e3a8a 0%, #1e293b 100%)",
            height: "100%",
            width: "100%",
            display: "block",
            position: "absolute",
            top: 0,
            left: 0
          }}
        >
          <ambientLight intensity={2.2} color="#f8fafc" />
          <hemisphereLight
            intensity={1.2}
            skyColor="#dbeafe"
            groundColor="#0f172a"
          />
          <directionalLight
            position={[8, 10, 6]}
            intensity={3.2}
            color="#ffffff"
            castShadow
          />
          <directionalLight
            position={[-7, 6, -8]}
            intensity={2.2}
            color="#bfdbfe"
          />
          <directionalLight
            position={[0, -8, 4]}
            intensity={1.1}
            color="#e2e8f0"
          />
          <pointLight position={[12, 8, 12]} intensity={1.8} color="#93c5fd" />
          <pointLight position={[-12, 6, -10]} intensity={1.6} color="#67e8f9" />
          <pointLight position={[0, 14, 0]} intensity={1.6} color="#f1f5f9" />

          <Suspense fallback={null}>
            <OilRigViewer
              modelPath="https://tbwhwuvqltgsynnmqvuh.supabase.co/storage/v1/object/public/model/oil-rig-compress.glb"
              scale={0.27}
              autoRotate={false}
              instrumentDbId={instrumentData?.id}
              instrumentId={instrumentData?.instrumentId}
              restrictInteraction={true}
              isCameraInteracting={isCameraInteracting}
              onMeshClick={(meshInfo) => setSelectedMeshInfo(meshInfo)}
              onLoad={() => setIsLoading(false)}
            />
          </Suspense>

          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            rotateSpeed={0.5}
            minDistance={500}
            maxDistance={3000}
            target={[0, 0, 220]}
            onStart={() => setIsCameraInteracting(true)}
            onEnd={() => setIsCameraInteracting(false)}
          />
        </Canvas>
      </LeftPane>

      <RightPane>
        <MeshInfoPanel
          instrumentData={instrumentData}
          meshInfo={selectedMeshInfo}
        />
      </RightPane>
    </ViewerContainer>
  );
};

export default Instrument3DViewer;
