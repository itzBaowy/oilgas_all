import styled from "styled-components";

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-family: "Lexend", sans-serif;
  width: 70%;
`;

export const TextFieldWrapper = styled.div`
  width: 100%;
  height: 50px;
  border: 1px solid #ccc;
  border-radius: 12px;
  display: flex;
  align-items: center;

  @media screen and (max-width: 425px) {
    height: 40px;
  }
`;

export const PassIcon = styled.div`
  margin-right: 5px;
`;

export const Label = styled.span`
  font-size: 0.9rem;
  color: #686868;
  padding-left: 5px;

  @media screen and (max-width: 425px) {
    font-size: 0.6rem;
  }
`;
export const IconWrapper = styled.div`
  margin: 0 10px;
  border-right: 1px solid #ccc;
  padding-right: 10px;
`;
export const Input = styled.input`
  outline: none !important;
  width: 100%;
  padding-right: 10px;
color:black;
  @media screen and (max-width: 425px) {
    font-size: 0.6rem;
  }
`;
