import styled, { keyframes } from "styled-components";

export const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

export const pulse = keyframes`
  0%, 100% { opacity: 1; }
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

export const Card = styled.div`
  background: white;
  border-radius: 16px;
  padding: 3rem 2rem;
  box-shadow: 0 20px 25px -5px rgba(239, 68, 68, 0.1);
  text-align: center;
  max-width: 400px;
  width: 100%;
`;

export const SpinnerWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 2rem;
`;

export const Spinner = styled.div`
  width: 48px;
  height: 48px;
  border: 4px solid #fed7aa;
  border-top-color: #f97316;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`;

export const Title = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  background: linear-gradient(90deg, #ea580c 0%, #dc2626 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

export const Description = styled.p`
  color: #6b7280;
  font-size: 0.875rem;
  font-weight: 400;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;
