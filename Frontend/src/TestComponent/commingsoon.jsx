import React, { useState, useEffect } from "react";
import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  0%, 100% { opacity: 0.2; transform: scale(1); }
  50% { opacity: 0.3; transform: scale(1.05); }
`;

const progressAnimation = keyframes`
  0% { width: 0%; }
  100% { width: 70%; }
`;

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #fff7ed 0%, #fee2e2 50%, #ffedd5 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Lexend", sans-serif;
`;

const Content = styled.div`
  max-width: 600px;
  width: 100%;
  text-align: center;
`;

const AnimatedCircleWrapper = styled.div`
  margin-bottom: 3rem;
  display: flex;
  justify-content: center;
  position: relative;
`;

const OuterCircle = styled.div`
  width: 128px;
  height: 128px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fb923c 0%, #ef4444 100%);
  opacity: 0.2;
  animation: ${pulse} 2s ease-in-out infinite;
  position: relative;
`;

const MiddleCircle = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
  box-shadow: 0 20px 25px -5px rgba(239, 68, 68, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
`;

const InnerCircle = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Dot = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
`;

const Title = styled.h1`
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  background: linear-gradient(90deg, #ea580c 0%, #dc2626 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 640px) {
    font-size: 2.5rem;
  }
`;

const Description = styled.p`
  font-size: 1.25rem;
  color: #374151;
  margin-bottom: 2rem;
  font-weight: 300;
`;

const ProgressBarWrapper = styled.div`
  max-width: 400px;
  margin: 0 auto 2rem;
`;

const ProgressBarBg = styled.div`
  height: 8px;
  background: #e5e7eb;
  border-radius: 9999px;
  overflow: hidden;
`;

const ProgressBarFill = styled.div`
  height: 100%;
  background: linear-gradient(90deg, #f97316 0%, #dc2626 100%);
  border-radius: 9999px;
  animation: ${progressAnimation} 2s ease-out forwards;
`;

const InfoText = styled.p`
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 2rem;
  font-weight: 400;
`;

export default function ComingSoon({ componentName }) {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <link
        href="https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <Container>
        <Content>
          <AnimatedCircleWrapper>
            <OuterCircle>
              <MiddleCircle>
                <InnerCircle>
                  <Dot />
                </InnerCircle>
              </MiddleCircle>
            </OuterCircle>
          </AnimatedCircleWrapper>

          <Title>
            {componentName} <br /> Coming Soon
          </Title>

          <Description>This feat is developing{dots}</Description>

          <ProgressBarWrapper>
            <ProgressBarBg>
              <ProgressBarFill />
            </ProgressBarBg>
          </ProgressBarWrapper>

          <InfoText>We are working hard</InfoText>
        </Content>
      </Container>
    </div>
  );
}
