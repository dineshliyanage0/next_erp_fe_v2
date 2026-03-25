import Logo from "@/components/common/Logo";
import FormInput from "@/components/common/form-components/FormInput";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { AUTH } from "@/consts/methods.consts";
import { customeJsonParser } from "@/utils/utils";
import { Label } from "@radix-ui/react-label";
import { useLocalStorage } from "@uidotdev/usehooks";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const ChangePasswordPage = () => {
    const { key } = useParams()
    const navigate = useNavigate();
    const [storeValue] = useLocalStorage('organization_details', '')
    const { call, loading } = useFrappePostCall(AUTH.CHANGE_PASSWORD)

    const title = get(storeValue, 'title', '')

    const formik = useFormik({
        initialValues: {
            username: "",
        },
        validationSchema: Yup.object({
            pwd: Yup.string().required("Password is required"),
            confirm_pwd: Yup.string().required("Confirm Password is required")
                .oneOf([Yup.ref("pwd"), ""], "Passwords must match")
        }),
        onSubmit: async (values: any) => {
            toast.promise(call({
                new_pwd: values.pwd,
                key: key
            }), {
                loading: 'Submitting...',
                error: (error: any) => {
                    const err_msg = error._server_messages ?  customeJsonParser(customeJsonParser(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    navigate("/login");
                    return "Password has been changed successfully";
                },
                finally() {

                },
            });
        }
    });

    return (
        <>
            <div
                className="container relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
                <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
                    <div className="absolute inset-0">
                        <img src={'https://illustrations.popsy.co/amber/product-launch.svg'} className="object-cover w-full h-full" alt="" />
                    </div>
                    <div className="relative z-20 flex items-center text-lg font-medium text-black">
                        <Logo labelClassName="text-black" />
                    </div>
                    <h1 className="text-black z-20 font-medium">{title}</h1>

                    <div className="relative z-20 mt-auto">
                        <blockquote className="space-y-2">
                            <footer className="text-sm drop-shadow-md text-black">Powered by <a className="drop-shadow-sm font-medium" href="https://dlad.io">DLAD Software Solutions</a></footer>
                        </blockquote>
                    </div>
                </div>
                <div className="lg:p-8">
                    <div
                        className="mx-auto flex h-screen md:h-full flex-col justify-center space-y-6 w-72 sm:w-[350px]">
                        <div className="flex flex-col space-y-2 text-center">
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Change password
                            </h1>
                        </div>
                        <div className={"grid gap-6"}>
                            <form onSubmit={formik.handleSubmit} className="grid gap-3">
                                <div className="grid gap-3">
                                    <Label className="sr-only" htmlFor="email">
                                        Password
                                    </Label>
                                    <FormInput label="Password" isRequired={true} placeholder="*****" name="pwd"
                                        formik={formik}
                                        type="password" isDisabled={loading} />
                                    <FormInput label="Confirm Password" isRequired={true} placeholder="*****" name="confirm_pwd"
                                        formik={formik}
                                        type="password" isDisabled={loading} />
                                </div>
                                <Button type="submit" disabled={loading}>
                                    {loading && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    Submit
                                </Button>
                            </form>

                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default ChangePasswordPage