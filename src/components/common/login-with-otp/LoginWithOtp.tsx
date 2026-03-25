import FormInput from "@/components/common/form-components/FormInput";
import { useLoading } from "@/components/hooks/useLoading";
import { Button } from "@/components/ui/button";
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

export interface OtpInterface {
    verification: VerificationInterface;
    tmp_id: string;
}

export interface VerificationInterface {
    token_delivery?: boolean;
    prompt?: string;
    method: string;
    setup: boolean;
}

export interface PwdInterface {
    message: string;
    home_page: string;
    full_name: string;
}

enum LOGIN_STATE {
    PWD = "PWD",
    OTP_INIT = "OTP_INIT",
    OTP = "OTP",
}

type loginStateType = keyof typeof LOGIN_STATE;

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> { }

const loginTypeIdentifier = (res: OtpInterface | PwdInterface, loginState: any): loginStateType => {
    if ("verification" in res && "tmp_id" in res && res.verification.method == "Email") {
        //otp init
        if (loginState) {
            loginState[1]("OTP_INIT");
        }

        return LOGIN_STATE.OTP_INIT;
    }

    if ("verification" in res && "tmp_id" in res && res.verification.setup == true) {
        //otp authentication
        if (loginState) {
            loginState[1]("OTP");
        }

        return LOGIN_STATE.OTP;
    }

    //pwd authentication
    if (loginState) {
        loginState[1]("PWD");
    }

    return LOGIN_STATE.PWD;
}

export const LoginWithOtp = ({ className, ...props }: UserAuthFormProps) => {
    const loginState = useState<loginStateType>("PWD")
    const tempIdState = useState<string | null>(null);

    const [lState] = loginState;

    return (
        <>
            <div className={cn("grid gap-6", className)} {...props}>
                {lState === "PWD" && (
                    <PwdLogin loginState={loginState} tempIdState={tempIdState} />
                )}

                {(lState === "OTP_INIT" || lState === "OTP") && (
                    <OtpLogin loginState={loginState} tempIdState={tempIdState} />
                )}
            </div>
        </>
    )
}

const PwdLogin = ({ loginState, tempIdState }: { loginState: any, tempIdState: any }) => {
    const navigate = useNavigate()
    const { hideLoading, isLoading, showLoading } = useLoading();
    const { login } = useFrappeAuth();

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
            toast.promise(login(values) as any, {
                loading: 'Signing in...',
                error: (error: Error) => {
                    return error?.message || "An error occurred";
                },
                success(res: OtpInterface | PwdInterface) {
                    const state = loginTypeIdentifier(res, loginState);

                    if (state == "OTP_INIT" || state == "OTP") {
                        tempIdState[1]((res as OtpInterface).tmp_id);
                    }

                    if (state == "PWD") {
                        navigate("/app");
                        keyInvalidator(["SHADCN"]);
                        return "Logged in successfully";
                    }

                    let message = "Logged in successfully";

                    if (state == "OTP_INIT") {
                        message = (res as OtpInterface).verification.prompt as string;
                    }

                    if (state == "OTP") {
                        message = "Enter Code displayed in OTP App to continue.";
                    }

                    return message;
                },
                finally() {
                    hideLoading();
                },
            });
        }
    });

    return (
        <form key={"pwd"} id="pwd" onSubmit={formik.handleSubmit} className="grid gap-3">
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Login
                </h1>
                <p className="text-sm text-muted-foreground">
                    Enter your credentials to continue
                </p>
            </div>

            <div className="grid gap-3">
                <Label className="sr-only" htmlFor="email">
                    Email
                </Label>
                <FormInput label="Username" isRequired={true} placeholder="name@example.com" name="username" formik={formik}
                    type="text" isDisabled={isLoading} />
                <FormInput label="Password" isRequired={true} placeholder="*****" name="password" formik={formik}
                    type="password" isDisabled={isLoading} />
            </div>
            <div className="flex">
                <Button variant="link" className="text-gray-500 font-bold p-0 pointer-events-none opacity-55">Forgot Password?</Button>
            </div>
            <Button type="submit" disabled={isLoading}>
                {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Sign In
            </Button>
        </form>
    )
}

const OtpLogin = ({ tempIdState, loginState }: { tempIdState: any, loginState: any }) => {
    const navigate = useNavigate();
    const { hideLoading, isLoading, showLoading } = useLoading();
    const { call } = useFrappePostCall("login");

    const formik = useFormik({
        initialValues: {
            otp: 0
        },
        validationSchema: Yup.object({
            otp: Yup.number().min(6).required("Verification code is required"),
        }),
        onSubmit: async (values) => {
            showLoading();

            const params = {
                tmp_id: tempIdState[0],
                otp: values.otp,
                device: "mobile"
            }

            toast.promise(call(params) as any, {
                loading: 'Verifying...',
                error: (error: Error) => {
                    return error?.message || "An error occurred";
                },
                success() {
                    navigate("/app");
                    tempIdState[1](null);
                    keyInvalidator(["SHADCN"]);
                    return "Logged in successfully";
                },
                finally() {
                    hideLoading();
                },
            });
        }
    })

    const goBackToLogin = () => {
        if (loginState[1]) {
            loginState[1]("PWD");
        }
    }

    const message: any = {
        OTP_INIT: "Please check your registered email address for instructions on how to proceed. Do not close this window as you will have to return to it.",
        OTP: "Enter Code displayed in OTP App."
    }

    return (
        <form key={"otp"} id="otp" onSubmit={formik.handleSubmit} className="grid gap-3">
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Verification
                </h1>
                <p className="text-sm text-muted-foreground">
                    {message[loginState[0] as string]}
                </p>
            </div>

            <div className="grid gap-3">
                <FormInput min={6} placeholder="Verification Code" name="otp" formik={formik}
                    type="number" isDisabled={isLoading} />
            </div>
            <div className="flex">
                <Button type="button" variant="link" onClick={goBackToLogin} className="text-gray-500 font-bold p-0">Back to login</Button>
            </div>
            <Button type="submit" disabled={isLoading}>
                {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Verify
            </Button>
        </form>
    )
}

LoginWithOtp.displayName = "LoginWithOtp";
(LoginWithOtp as any).version = "1.0.0-beta-v1";