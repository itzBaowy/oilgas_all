import styled, { keyframes } from "styled-components";

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.5; }
`;

export const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #fff7ed 0%, #fee2e2 50%, #ffedd5 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  font-family: "Lexend", sans-serif;
`;

export const Content = styled.div`
  max-width: 500px;
  width: 100%;
  text-align: center;
`;

export const IconWrapper = styled.div`
  margin-bottom: 2rem;
  display: flex;
  justify-content: center;
  position: relative;
`;

export const ShieldCircle = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fb923c 0%, #ef4444 100%);
  opacity: 0.15;
  animation: ${pulse} 2s ease-in-out infinite;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const ShieldIcon = styled.div`
  width: 80px;
  height: 90px;
  background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
  clip-path: polygon(50% 0%, 100% 20%, 100% 70%, 50% 100%, 0% 70%, 0% 20%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 25px -5px rgba(239, 68, 68, 0.4);
  animation: ${shake} 3s ease-in-out infinite;
`;

export const LockIcon = styled.div`
  width: 30px;
  height: 35px;
  position: relative;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 18px;
    height: 18px;
    border: 3px solid white;
    border-radius: 50% 50% 0 0;
    border-bottom: none;
  }

  &::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 26px;
    height: 20px;
    background: white;
    border-radius: 3px;
  }
`;

export const ErrorCode = styled.div`
  font-size: 6rem;
  font-weight: 700;
  line-height: 1;
  margin-bottom: 1rem;
  background: linear-gradient(90deg, #ea580c 0%, #dc2626 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 640px) {
    font-size: 4.5rem;
  }
`;

export const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #1f2937;

  @media (max-width: 640px) {
    font-size: 1.5rem;
  }
`;

export const Description = styled.p`
  font-size: 1rem;
  color: #6b7280;
  margin-bottom: 2.5rem;
  font-weight: 400;
  line-height: 1.6;
`;

export const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
`;

export const Button = styled.button`
  padding: 0.75rem 2rem;
  border-radius: 9999px;
  font-weight: 500;
  font-size: 0.875rem;
  font-family: "Lexend", sans-serif;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.2);
  }
`;

export const PrimaryButton = styled(Button)`
  background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
  color: white;

  &:hover {
    background: linear-gradient(135deg, #ea580c 0%, #b91c1c 100%);
  }
`;

export const SecondaryButton = styled(Button)`
  background: white;
  color: #ea580c;
  border: 2px solid #fed7aa;

  &:hover {
    background: #fff7ed;
    border-color: #f97316;
  }
`;

export const InfoBox = styled.div`
  margin-top: 2rem;
  padding: 1rem 1.5rem;
  background: white;
  border-radius: 12px;
  border-left: 4px solid #f97316;
  text-align: left;
`;

export const InfoTitle = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: #ea580c;
  margin-bottom: 0.5rem;
`;

export const InfoText = styled.div`
  font-size: 0.813rem;
  color: #6b7280;
  line-height: 1.5;
`;
