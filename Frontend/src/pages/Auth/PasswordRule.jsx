import { CircleCheck, CircleX } from "lucide-react";
import React from "react";
import styled, { css } from "styled-components";

export default function PasswordRule({ password }) {
  const checks = {
    length: /.{8,}/.test(password),
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
  };

  const renderText = (isValid, text) => {
    return (
      <ListStyled $isValid={isValid}>
        <Icon>
          {isValid ? (
            <CircleCheck size={12} />
          ) : (
            <CircleX color="red" size={12} />
          )}
        </Icon>
        <span>{text}</span>
      </ListStyled>
    );
  };

  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {renderText(checks.length, "At least 8 characters")}
      {renderText(checks.uppercase, "Contains uppercase letter")}
      {renderText(checks.lowercase, "Contains lowercase letter")}
      {renderText(checks.number, "Contains a number")}
    </ul>
  );
}

const ListStyled = styled.li`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  font-size: 12px;
  gap: 5px;
  ${(props) =>
    props.$isValid
      ? css`
          color: green;
        `
      : css`
          color: #f54545;
        `}
`;

const Icon = styled.span`
  font-size: 12px;
`;
