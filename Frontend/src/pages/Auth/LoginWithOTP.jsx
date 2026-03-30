import { ArrowLeft } from "lucide-react";
import * as S from "./styles/Auth.styled";
import { useFormik } from "formik";
import { useLoginWithOtp } from "@/hooks/AuthHooks/useLoginWithOTP";
import { generateDeviceId } from "@/utils/AuthHelper";
import { AUTH_MESSAGES } from "@/messages/toastConstants";
import { useNavigate } from "react-router";
import { AutoRedirect } from "@/routes/route";
import { useNotification } from "@/components/common/NotificationStack";
import { otpSchema } from "@/validation/AuthValidation";
import VerticalLoading from "@/components/common/VerticalLoading";

export default function LoginWithOtp({ setRequireOtp, email, deviceId }) {
  const { loading, error, loginWithOtp } = useLoginWithOtp();
  //   const [seconds, setSeconds] = useState(59);
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();

  console.log("toi day ne");

  // Countdown resend
  //   useEffect(() => {
  //     if (seconds === 0) return;
  //     const timer = setInterval(() => {
  //       setSeconds((prev) => prev - 1);
  //     }, 1000);
  //     return () => clearInterval(timer);
  //   }, [seconds]);

  const formik = useFormik({
    initialValues: {
      otp: "",
    },
    validationSchema: otpSchema,
    onSubmit: async (values) => {
      let id = deviceId;

      if (!id) id = generateDeviceId();
      try {
        const res = await loginWithOtp(email, id, values.otp);

        showSuccess(
          AUTH_MESSAGES.LOGIN.SUCCESS.title,
          AUTH_MESSAGES.LOGIN.SUCCESS.message,
        );

        navigate(AutoRedirect(res.role?.name));
      } catch {
        const errorMessage =
          error || AUTH_MESSAGES.LOGIN.INVALID_CREDENTIALS.message;
        showError(AUTH_MESSAGES.LOGIN.INVALID_CREDENTIALS.title, errorMessage);
      }
    },
  });

  // nhập số + auto next
  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const chars = formik.values.otp.padEnd(6, "").split("");
    chars[index] = value;

    const newOtp = chars.join("").trimEnd();
    formik.setFieldValue("otp", newOtp);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  // xử lý paste OTP
  const handlePaste = (e, index) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();

    const allDigits = pastedData.split("").filter((char) => /^\d$/.test(char));
    if (allDigits.length === 0) return;

    const chars = formik.values.otp.padEnd(6, "").split("");

    if (allDigits.length === 6) {
      const newOtp = allDigits.join("");
      formik.setFieldValue("otp", newOtp);

      setTimeout(() => {
        document.getElementById(`otp-5`)?.focus();
      }, 0);
      return;
    }

    allDigits.forEach((digit, i) => {
      if (index + i < 6) {
        chars[index + i] = digit;
      }
    });

    const newOtp = chars.join("").trimEnd();
    formik.setFieldValue("otp", newOtp);

    const lastIndex = Math.min(index + allDigits.length - 1, 5);
    if (lastIndex < 5) {
      setTimeout(() => {
        document.getElementById(`otp-${lastIndex + 1}`)?.focus();
      }, 0);
    }
  };
  console.log("0lalkallalsdjahgdshahssbdhVBA");

  const handleKeyDown = (e, index) => {
    const key = e.key;

    const chars = formik.values.otp.padEnd(6, "").split("");
    // nhập số
    if (/^\d$/.test(key)) {
      e.preventDefault();

      chars[index] = key;
      formik.setFieldValue("otp", chars.join("").trimEnd());

      if (index < 5) {
        document.getElementById(`otp-${index + 1}`)?.focus();
      }
    }

    // BACKSPACE → LUÔN LÙI
    if (key === "Backspace") {
      e.preventDefault();
      if (chars[index]) {
        chars[index] = "";
      } else if (index > 0) {
        chars[index - 1] = "";
        document.getElementById(`otp-${index - 1}`)?.focus();
      }
      formik.setFieldValue("otp", chars.join("").trimEnd());
    }

    // ENTER → submit
    if (key === "Enter") {
      e.preventDefault();
      formik.submitForm();
    }

    // ← (arrow left) cũng cho lùi
    if (key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      document.getElementById(`otp-${index - 1}`)?.focus();
    }

    // → (arrow right)
    if (key === "ArrowRight" && index < 5) {
      e.preventDefault();
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const otpArray = (formik.values.otp || "").padEnd(6, " ").split("");

  return (
    <S.Container>
      <S.AuthStyledWrapper>
        <S.BackLink onClick={() => setRequireOtp(false)}>
          <ArrowLeft size={18} />
          <span>Back</span>
        </S.BackLink>

        <S.Title>Enter OTP</S.Title>

        <S.Text>
          We’ve sent a security code to your email <br />
          <strong>{email}</strong>
        </S.Text>

        {/* FORM */}
        <S.Form onSubmit={formik.handleSubmit} noValidate>
          {/* Disabled Email */}
          <S.EmailWrapper>
            <S.EmailInput type="email" value={email} disabled />
          </S.EmailWrapper>

          {/* OTP Inputs */}
          <S.OTPWrapper>
            {otpArray.map((digit, index) => (
              <S.OTPInput
                id={`otp-${index}`}
                key={index}
                name="otp"
                value={digit}
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={(e) => handlePaste(e, index)}
                inputMode="numeric"
              />
            ))}
          </S.OTPWrapper>

          {/* Error */}
          {formik.touched.otp && formik.errors.otp && (
            <S.ErrorText>{formik.errors.otp}</S.ErrorText>
          )}

          {/* Submit */}
          <S.ButtonWrapper>
            <S.Button $disabled={loading} disabled={loading} type="submit">
              {loading ? <VerticalLoading /> : "Verify OTP"}
            </S.Button>
          </S.ButtonWrapper>
        </S.Form>

        {/* Resend */}
        {/* <S.Text>
          Didn’t receive code?{" "}
          {seconds > 0 ? (
            <span style={{ color: "#f97316" }}>Resend ({seconds}s)</span>
          ) : (
            <span
              style={{ color: "#f97316", cursor: "pointer" }}
              onClick={() => setSeconds(59)}
            >
              Resend
            </span>
          )}
        </S.Text> */}
      </S.AuthStyledWrapper>
    </S.Container>
  );
}
