import * as Yup from "yup";

export const getUserSchema = (mode) => {
    return Yup.object().shape({
        fullName: Yup.string().required("Full Name is required"),
        phoneNumber: Yup.string()
            .required("Phone Number is required")
            .nullable()
            .matches(/^[0-9]{10,11}$/, "Phone Number must be 10-11 digits"),
        roleName: Yup.string().required("Role is required"),
        email: mode === "create"
            ? Yup.string().email("Invalid email").required("Email is required")
            : Yup.string(),
        password: mode === "create"
            ? Yup.string().required("Password is required")
            : Yup.string(),

        status: mode === "edit" ? Yup.string().required("Status is required") : Yup.string(),
    });
};