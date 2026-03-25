import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { ATTENDANCE_TAG, BANK_ENTRIES_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const CreateAttendanceSheetModal = ({ disclosure }: any) => {
    const navigate = useNavigate()
    const { createDoc, loading } = useFrappeCreateDoc({ invalidateKeys: [BANK_ENTRIES_TAGS.LIST] })

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            date: Yup.string().required("Date is required")
                .test(
                    "not-in-future",
                    "Date cannot be in the future",
                    value => !value || moment(value).isSameOrBefore(moment(), "day")
                )
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("Petro Attendance Sheet", values), {
                loading: "Creating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    formik.resetForm();
                    disclosure.onClose();
                    keyInvalidator([ATTENDANCE_TAG.LIST])

                    const docName = res?.name
                    const navigationPath = docName ? `/app/attendance-sheet/${docName}` : "/app/attendance"
                    navigate(navigationPath)

                    return "Attendance sheet has been created successfully!";
                }
            });
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            const today = new Date();
            formik.resetForm();
            formik.setFieldValue('date', today)
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="w-[330px]">
                <DialogHeader>
                    <DialogTitle>New Attendance Sheet</DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 gap-4 py-4">
                    <FormDatePicker
                        name="date"
                        formik={formik}
                        label="Date"
                        isRequired
                    />
                </div>
                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {/* {loading && <LoaderIcon className="animate-spin" />} */}
                        Create
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default CreateAttendanceSheetModal