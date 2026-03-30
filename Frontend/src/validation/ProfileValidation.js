import * as Yup from "yup";

export const profileSchema = Yup.object().shape({
  fullName: Yup.string()
    .required("Full Name is required")
    .min(2, "Full Name must be at least 2 characters")
    .max(100, "Full Name must not exceed 100 characters")
    .matches(/^[a-zA-ZÀ-ỹ0-9\s()]+$/, "Full Name can only contain letters and spaces"),
  
  phoneNumber: Yup.string()
    .required("Phone Number is required")
    .matches(/^[0-9]{10,11}$/, "Phone Number must be 10-11 digits"),
});
