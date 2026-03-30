import styled from "styled-components";

export const PageWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  background-color: #0a0e1a;

  h1 {
    font-size: 400px;
    color: #e6884d;
    font-weight: 600;
  }
`;

export const Info = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  position: relative;
  gap: 20px;
  top: -30%;
  border-radius: 20px;
  background-color: rgba(238, 236, 236, 0.2);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(5px);

  color: white;
  padding: 20px;

  span {
    text-align: center;
  }

  h2 {
    font-size: 25px;
    font-weight: 500;
  }
`;
