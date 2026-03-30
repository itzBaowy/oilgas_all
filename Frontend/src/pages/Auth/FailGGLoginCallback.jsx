import { useEffect, useState } from "react";
import * as S from "./styles/GGLoginCallback.styled"; // dùng chung style
import { AUTH_MESSAGES } from "@/messages/toastConstants";

export const FailGGLoginCallback = () => {
  const [dots, setDots] = useState("");
  const [errorMsg, setErrorMsg] = useState("Google login failed");

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);

    const params = new URLSearchParams(window.location.search);

    const error = params.get("error");
    const message = params.get("message");

    if (error || message) {
      setErrorMsg(decodeURIComponent(message || error));
    } else {
      setErrorMsg(AUTH_MESSAGES.LOGIN.GG_FAIL.message);
    }

    return () => clearInterval(dotsInterval);
  }, []);

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <S.Container>
        <S.Card>
          <S.SpinnerWrapper>
            <S.Spinner />
          </S.SpinnerWrapper>
          <S.Title>Login Failed</S.Title>
          <S.Description>
            {errorMsg}
            {dots}
          </S.Description>
        </S.Card>
      </S.Container>
    </>
  );
};
