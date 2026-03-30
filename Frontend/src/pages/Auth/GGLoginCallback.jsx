import { useEffect, useState } from "react";
import * as S from "./styles/GGLoginCallback.styled";

export const handleLoginGoogle = () => {
  const width = 500;
  const height = 600;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;

  window.open(
    import.meta.env.VITE_LOGIN_GOOGLE,
    "GoogleLogin",
    `width=${width},height=${height},left=${left},top=${top}`,
  );
};

export const GGLoginCallback = () => {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);

    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get("accessToken");
    const refreshToken = params.get("refreshToken");

    if (!accessToken || !refreshToken) {
      window.close();
      clearInterval(dotsInterval);
      return;
    }

    if (window.opener) {
      window.opener.postMessage(
        {
          type: "GOOGLE_LOGIN_SUCCESS",
          payload: { accessToken, refreshToken },
        },
        `${import.meta.env.VITE_FRONTEND_VERCEL_URL}`,
      );

      setTimeout(() => {
        window.close();
      }, 200);
    } else {
      setTimeout(() => {
        window.location.href = "/login";
      }, 800);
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
          <S.Title>Logging in</S.Title>
          <S.Description>Please wait a moment{dots}</S.Description>
        </S.Card>
      </S.Container>
    </>
  );
};
