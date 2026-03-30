import React from "react";
import * as S from "./styles/PageHeader.styled";

const PageHeader = ({ title, highlight, subtitle, actions, className }) => {
  const isDashboard = String(title || "").toLowerCase().includes("dashboard");

  return (
    <S.HeaderContainer className={className}>
      <S.TitleSection>
        <S.Title $isDashboard={isDashboard}>
          {title}
          {highlight && (
            <span className="highlight-wrapper">
              {String(highlight).split("").map((char, index) => (
                <span
                  key={index}
                  className="bouncing-letter"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </span>
          )}
        </S.Title>
        {subtitle && <S.Subtitle>{subtitle}</S.Subtitle>}
      </S.TitleSection>
      {actions && <S.ActionsSection>{actions}</S.ActionsSection>}
    </S.HeaderContainer>
  );
};

export default PageHeader;