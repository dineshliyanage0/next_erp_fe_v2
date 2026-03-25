import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { EXCESS_PAYMENT, SHIFT } from "@/consts/methods.consts";
import { EXCESS_PAYMENT_TAGS, PUMPER_TAGS, SEARCH_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const CreateExcessPaymentModal = ({ disclosure }: any) => {
    const { id } = useParams()
    const navigate = useNavigate()

    const { createDoc, loading } = useFrappeCreateDoc({ invalidateKeys: [EXCESS_PAYMENT_TAGS.LIST, EXCESS_PAYMENT.GET_LIST_WISE_PUMPER + id] })

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            posting_date: Yup.string().required("Posting date is required"),
            amount: Yup.string().required("Amount is required"),
            pumper: Yup.string().required("Pumper is required")
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("Excess Payment", values), {
                loading: "Creating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    disclosure.onClose();
                    formik.resetForm();
                    keyInvalidator([PUMPER_TAGS.PUMPER, 'customer'])

                    const docName = res?.name
                    const navigationPath = docName ? `/app/excess-payment/${docName}` : "/app/excess-payment"
                    navigate(navigationPath)

                    return "Excess payment has been created successfully!";
                }
            });
        }
    })

    useEffect(() => {
        formik.setValues({
            "pumper": id
        })
    }, [disclosure.isOpen, id])

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Create New Excess Payment</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4">
                    <FormDatePicker name="posting_date" formik={formik} label="Posting Date" isRequired />
                    <FormSearchableDropdown
                        isRequired
                        label="Pumper"
                        name="pumper"
                        formik={formik}
                        method={SHIFT.SEARCH_PUMPER}
                        methodBody={{}}
                        swrKey={SEARCH_TAGS.PUMPERS}
                        swrConfig={{ revalidateIfStale: true }} />
                    <FormInput type="number" isDisabled={loading} isRequired label="Amount" name="amount" formik={formik} />
                </div>
                <div className="grid grid-cols-1 gap-4 pb-4">
                    <FormTextArea isDisabled={loading} label="Remarks" name="remarks" formik={formik} />
                </div>
                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Create
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
}

export default CreateExcessPaymentModal