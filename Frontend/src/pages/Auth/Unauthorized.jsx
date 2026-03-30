import * as S from "./styles/Unauthorized";

export default function Unauthorized() {
  const handleGoBack = () => {
    window.history.back();
  };

  const handleGoHome = () => {
    window.location.href = "/";
  };

  const handleContactSupport = () => {
    console.log("Contact support");
  };

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <S.Container>
        <S.Content>
          <S.IconWrapper>
            <S.ShieldCircle>
              <S.ShieldIcon>
                <S.LockIcon />
              </S.ShieldIcon>
            </S.ShieldCircle>
          </S.IconWrapper>

          <S.ErrorCode>403</S.ErrorCode>

          <S.Title>Access Denied</S.Title>

          <S.Description>
            You do not have permission to access this page. Please contact the
            administrator if you believe this is a mistake.
          </S.Description>

          <S.ButtonGroup>
            <S.PrimaryButton onClick={handleGoHome}>
              Go to Homepage
            </S.PrimaryButton>
            <S.SecondaryButton onClick={handleGoBack}>
              Go Back
            </S.SecondaryButton>
          </S.ButtonGroup>

          <S.InfoBox>
            <S.InfoTitle>Need help?</S.InfoTitle>
            <S.InfoText>
              If you believe you should have access, please{" "}
              <span
                onClick={handleContactSupport}
                style={{
                  color: "#ea580c",
                  fontWeight: 500,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                contact support
              </span>
            </S.InfoText>
          </S.InfoBox>
        </S.Content>
      </S.Container>
    </>
  );
}
