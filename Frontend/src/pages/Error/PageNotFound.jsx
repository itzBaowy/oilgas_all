import { Button } from "@/components/ui/button";
import { Info, PageWrapper } from "./styles/PageNotFound.styled";
import { useNavigate } from "react-router";

export default function PageNotFound() {
  const navigate = useNavigate();
  return (
    <PageWrapper>
      <h1>404</h1>
      <Info>
        <h2>Oops! Page not found</h2>
        <span>
          It seems the page you're looking for doesn't exist or has been moved.{" "}
          <br />
          Don't worry, let's get you back on track
        </span>
        <Button variant="success" onClick={() => navigate(-1)}>
          Back to previous page{" "}
        </Button>
      </Info>
    </PageWrapper>
  );
}
