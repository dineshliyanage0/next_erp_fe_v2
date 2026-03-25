import FormInput from "@/components/common/form-components/FormInput";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { EXPENSES_TAGS, SHIFT_PERIOD_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewShiftPeriodModal = ({ disclosure }: any) => {
    const navigate = useNavigate()
    const { createDoc, loading } = useFrappeCreateDoc({ invalidateKeys: [EXPENSES_TAGS.LIST] })

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            code: Yup.string().trim().required("Period is Required"),
            title: Yup.string().trim().required("Title is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("Shift Period", values), {
                loading: "Creating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    disclosure.onClose();
                    formik.resetForm();
                    const docName = res?.name
                    const navigationPath = docName ? `/app/shift-period/${docName}` : "/app/shift-period"
                    navigate(navigationPath)
                    keyInvalidator([SHIFT_PERIOD_TAGS.LIST, 'shift-period-list'])
                    return "Shift Period has been created successfully!";
                }
            });
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>New Shift Period</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-3 py-4">

                    <FormInput
                        type="text"
                        isDisabled={loading}
                        isRequired
                        label="Period"
                        name="code"
                        formik={formik}
                    />

                    <FormInput
                        type="text"
                        isDisabled={loading}
                        isRequired
                        label="Title"
                        name="title"
                        formik={formik}
                    />

                </div>
                <DialogFooter>
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'destructive'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Create
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default NewShiftPeriodModal