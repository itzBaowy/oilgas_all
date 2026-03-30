import { useState } from "react";
import * as S from "./../styles/AuthTextField.styled";
import { Eye, EyeOff } from "lucide-react";

export default function AuthTextField({
  label,
  placeHolder,
  icon,
  value,
  name,
  onChange,
  onBlur,
  error,
  fieldPass,
}) {
  const [isPassword, setIsPassword] = useState(true);
  return (
    <S.Container>
      <S.Label>{label}</S.Label>
      <S.TextFieldWrapper>
        <S.IconWrapper>{icon}</S.IconWrapper>
        <S.Input
          name={name}
          value={value}
          placeholder={placeHolder}
          onChange={onChange}
          onBlur={onBlur}
          type={isPassword && fieldPass ? "password" : "text"}
        />
        {fieldPass && value.length > 0 && (
          <S.PassIcon onClick={() => setIsPassword((prev) => !prev)}>
            {isPassword ? <Eye /> : <EyeOff />}
          </S.PassIcon>
        )}
      </S.TextFieldWrapper>
      {error && (
        <p style={{ color: "red", fontSize: "0.8rem", paddingLeft: "5px" }}>
          {error}
        </p>
      )}
    </S.Container>
  );
}
