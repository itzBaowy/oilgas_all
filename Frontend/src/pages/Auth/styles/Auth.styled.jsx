import styled from "styled-components";

import SignInImage from "./../../../assets/imgs/SignInImage.png";

export const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  background-image: url(${SignInImage});
  height: 100vh;
  background-size: cover;
  background-position: center;

  @media screen and (min-width: 530px) {
    width: 100vw;
  }
`;

export const AuthStyledWrapper = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  align-items: center;
  background-color: white;
  padding: 10px;
  font-family: "Lexend", sans-serif;
  border-radius: 20px;
  min-width: 500px;

  @media screen and (max-width: 425px) {
    min-width: 400px;
  }

  @media screen and (max-width: 375px) {
    min-width: 340px;
    margin: 0 5px;
  }
`;

export const LogoWrapper = styled.div`
  padding: 15px;
  img {
    width: 150px;
    height: auto;
    object-fit: contain;
  }
`;

export const IconWrapper = styled.div`
  width: 72px;
  height: 72px;
  border-radius: 40px;
  background-color: var(--sidebar-border);
  border: 2px solid var(--primary);

  display: flex;
  align-items: center;
  justify-content: center;

  margin-top: 12px;
  margin-bottom: 20px;

  img {
    width: 32px;
    height: 32px;
  }
`;

export const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  color: black;

  @media screen and (max-width: 375px) {
    font-size: 1.8rem;
  }
`;

export const Text = styled.span`
  font-size: 0.8rem;
  padding: 0 20px;
  color: #686868;
  text-align: center;
  :nth-child(1) {
    color: #e9b532;
    font-style: italic;
    cursor: pointer;
  }

  @media screen and (max-width: 375px) {
    font-size: 0.6rem;
  }
`;

export const Form = styled.form`
  display: contents;
`;

export const Action = styled.div`
  display: flex;
  justify-content: flex-end;
  align-content: center;
  align-items: center;
  width: 70%;
`;

export const Forgot = styled.span`
  cursor: pointer;
  color: #e9b532;
  font-style: italic;
  font-size: 0.8rem;
  @media screen and (max-width: 375px) {
    min-width: 0.4rem;
  }
`;

export const ButtonWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 16px;
  width: 70%;
`;

export const Button = styled.button`
  width: 100%;
  height: 43px;
  padding: 0 78px;
  border-radius: 90px;

  background: #e9b532;
  color: white;
  font-weight: 600;
  font-size: 1rem;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  border: none;
  cursor: ${(props) => (props.$disabled ? "not-allowed" : "pointer")};

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const BreakWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 70%;

  &::before {
    content: "";
    flex: 1;
    border-bottom: 1px solid #ccc;
    margin-right: 5px;
  }

  &::after {
    content: "";
    flex: 1;
    border-bottom: 1px solid #ccc;
    margin-left: 5px;
  }

  span {
    color: #ccc;
  }
`;

export const GGButtonWrapper = styled.div`
  width: 70%;
  margin-bottom: 10px;
`;

export const BackLink = styled.div`
  margin-top: 12px;

  display: flex;
  align-items: center;
  gap: 8px;

  font-size: 0.95rem;
  color: #6b7280;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const OTPWrapper = styled.div`
  display: flex;
  gap: 12px;
  margin: 5px 0;
`;

export const OTPInput = styled.input`
  width: 48px;
  height: 56px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  text-align: center;
  font-size: 1.2rem;
  outline: none;
  color: var(--sidebar-accent);

  &:focus {
    border-color: #f97316;
  }
`;

export const FooterText = styled.p`
  margin-top: 20px;
  font-size: 0.95rem;
  color: #6b7280;
  text-align: center;

  span {
    color: #f97316;
    cursor: pointer;
    font-weight: 500;
  }
`;

export const EmailWrapper = styled.div`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  width: 75%;
  height: 50px;
  cursor: not-allowed;
  background-color: #f6f6f6;
  border-radius: 15px;
  border: 1.5px solid #ccc;
`;

export const EmailInput = styled.input`
  margin-left: 20px;
  outline: none;
  color: var(--sidebar-ring);
  font-weight: 500;
`;

export const ErrorText = styled.span`
  font-size: 0.8rem;
  color: red;
`;
