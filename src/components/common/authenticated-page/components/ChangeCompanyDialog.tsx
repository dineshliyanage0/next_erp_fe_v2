import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { USER } from "@/consts/methods.consts";
import { customeJsonParser } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import { toast } from "sonner";
import * as Yup from "yup";
import FormDropDown from "../../form-components/FormDropDown";
import { useEffect } from "react";

export const ChangeCompanyDialog = ({ disclosure }: { disclosure: UseDisclosureProps }) => {
    const { call, loading } = useFrappePostCall(USER.SET_USER_COMPANY)
    const { data, isLoading } = useFrappeGetCall(USER.GET)

    const changeableCompanies = get(data, 'message.interchangeable_companies', [])
    const currentCompany = get(data, 'message.company', '')

    const formik = useFormik({
        initialValues: {
            company: "",
        },
        validationSchema: Yup.object({
            company: Yup.string().required("Company is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(call({
                company: values.company
            }), {
                loading: "Changing user company...",
                error: (error: Error) => {
                    const serverMessages: any = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return htmlSanitizer(message?.message || error.message || "An error occurred");
                },
                success() {
                    disclosure.onClose();
                    formik.resetForm();

                    if (window) {
                        window.location.reload();
                    }

                    return "Company Changed Successfully";
                }
            });
        }
    })

    useEffect(() => {
        if (!isLoading && currentCompany) {
            formik.setFieldValue('company', currentCompany)
        }
    }, [currentCompany])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="w-[400px]">
                <DialogHeader>
                    <DialogTitle className="text-red-900">Change company</DialogTitle>
                </DialogHeader>
                <DialogDescription className="text-red-800">
                    You are about to change the company associated with your login. If you are unsure about the implications of this change, please contact support before proceeding to ensure you understand the potential impacts.
                </DialogDescription>
                <div className="grid gap-4 py-4">
                    <FormDropDown
                        isRequired
                        isDisabled={loading}
                        label="Company" name="company"
                        formik={formik}
                        options={changeableCompanies}
                    />
                </div>
                <DialogFooter>
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button variant={'destructive'} disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Change
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    )
}