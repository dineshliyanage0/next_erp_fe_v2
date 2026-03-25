import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useLoading } from "@/components/common/form-components/hooks/useLoading";
import { useLocalStorage } from "@uidotdev/usehooks";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";
import { Label } from "@radix-ui/react-label";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeAuth, useFrappePostCall } from "frappe-react-hooks";
import { Loader2 } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { AUTH } from "@/consts/methods.consts";

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {
}

const LoginForm = ({ className, ...props }: UserAuthFormProps) => {
    const navigate = useNavigate();
    const { login } = useFrappeAuth()
    const [storeValue, setStoreValue]: any = useLocalStorage('organization_details', '')
    const { isLoading, hideLoading, showLoading } = useLoading();
    const [isForgotPassword, setIsForgotPassword] = useState(false)
    const { call} = useFrappePostCall(AUTH.FORGOT_PASSWORD)

    const changeOrgHandler = () => {
        setStoreValue({})
        navigate('/')
    }
    const formik = useFormik({
        initialValues: {
            username: "",
            password: "",
        },
        validationSchema: Yup.object({
            username: Yup.string().required("Username is required"),
            password: Yup.string().required("Password is required"),
        }),
        onSubmit: async (values) => {
            showLoading();
            toast.promise(login(values), {
                loading: 'Signing in...',
                error: (error: Error) => {
                    return error?.message || "An error occurred";
                },
                success() {
                    navigate("/app");
                    keyInvalidator(["SHADCN"])
                    return "Logged in successfully";
                },
                finally() {
                    hideLoading();
                },
            });
        }
    });

    const forgotPasswordFormik =  useFormik({
        initialValues: {
            username: "",
        },
        validationSchema: Yup.object({ username: Yup.string().required("Username is required") }),
        onSubmit: async (values) => {
            showLoading();
            toast.promise( call(values), {
                loading: 'Submitting...',
                error: (error: Error) => {
                    return error?.message || "An error occurred";
                },
                success() {
                    setIsForgotPassword(false);
                    forgotPasswordFormik.resetForm()
                    return "We have sent a password reset link to your email address.";
                },
                finally() {
                    hideLoading();
                },
            });
        }
    });

    const loginMarkup = (
        <>
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Welcome back, let's go in!
                </h1>
            </div>

            <div className={cn("grid gap-6", className)} {...props}>
                <form onSubmit={formik.handleSubmit} className="grid gap-3">
                    <div className="grid gap-3">
                        <Label className="sr-only" htmlFor="email">
                            Email
                        </Label>
                        <FormInput label="Username" isRequired={true} placeholder="name@example.com" name="username"
                            formik={formik}
                            type="text" isDisabled={isLoading} />
                        <FormInput label="Password" isRequired={true} placeholder="*****" name="password"
                            formik={formik}
                            type="password" isDisabled={isLoading} />
                    </div>
                    <div className="flex justify-between">
                        <Button type="button" variant="link" onClick={() => setIsForgotPassword(true)} className="text-gray-500 font-bold p-0">Forgot Password?</Button>
                        <Button type="button" variant="link" onClick={changeOrgHandler} className="text-gray-500 font-bold p-0">Change Org?</Button>
                    </div>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Sign In
                    </Button>
                </form>
            </div>
        </>
    )

    const forgotPasswordMarkup = (
        <>
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Forgot password
                </h1>
            </div>
            <div className={cn("grid gap-6", className)} {...props}>
                <form onSubmit={forgotPasswordFormik.handleSubmit} className="grid gap-3">
                    <div className="grid gap-3">
                        <Label className="sr-only" htmlFor="email">
                            Email
                        </Label>
                        <FormInput label="Email" isRequired={true} placeholder="name@example.com" name="username"
                            formik={forgotPasswordFormik}
                            type="text" isDisabled={isLoading} />
                    </div>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Submit
                    </Button>
                    <div className="w-full flex justify-center items-center">
                        <Button variant="link" onClick={() => setIsForgotPassword(false)} className="text-gray-500 font-bold p-0">Back to the login</Button>
                    </div>
                </form>

            </div>
        </>
    )

    if (isForgotPassword) {
        return forgotPasswordMarkup
    }

    return loginMarkup
}

export default LoginForm