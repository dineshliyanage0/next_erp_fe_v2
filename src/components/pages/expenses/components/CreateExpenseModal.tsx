import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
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
import { EXPENSES } from "@/consts/methods.consts";
import { EXPENSES_TAGS, PUMPER_TAGS } from "@/consts/tag.consts";
import { formikValueSetter } from "@/utils/utils";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const CreateExpenseModal = ({ disclosure }: any) => {
    const navigate = useNavigate()
    const { createDoc, loading } = useFrappeCreateDoc({ invalidateKeys: [EXPENSES_TAGS.LIST] })


    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            from_account: Yup.string().required("From account is required"),
            to_account: Yup.string().required("To account is required"),
            amount: Yup.string().required("Amount is required"),
            purpose: Yup.string().required("Purpose is required"),
            posting_date: Yup.string().required("Posting Date is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("FMS Expense", values), {
                loading: "Creating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    disclosure.onClose();
                    formik.resetForm();
                    const docName = res?.name
                    const navigationPath = docName ? `/app/expenses/${docName}` : "/app/expenses"
                    navigate(navigationPath)
                    keyInvalidator([PUMPER_TAGS.PUMPER])
                    return "Expense has been created successfully!";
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
            <DialogContent className="max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Create New Expense</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
                    <FormDatePicker name="posting_date" formik={formik} label="Posting Date" isRequired />
                    <FormDropDown method={EXPENSES.FROM_ACCOUNTS} isDisabled={loading} isRequired label="From Account" name="from_account" formik={formik} />
                    <FormSearchableDropdown
                        isRequired
                        label="To Account"
                        name="to_account"
                        formik={formik}
                        swrKey="create-expenses-to-account"
                        swrConfig={{ revalidateIfStale: true }}
                        method={EXPENSES.TO_ACCOUNTS} methodBody={{}} />
                    <FormInput type="number" isDisabled={loading} isRequired label="Amount" name="amount" formik={formik} />
                    <FormTextArea isDisabled={loading} isRequired label="Purpose" name="purpose" formik={formik} />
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

export default CreateExpenseModal