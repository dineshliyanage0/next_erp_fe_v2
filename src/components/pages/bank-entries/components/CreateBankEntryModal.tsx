import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { BANK_ENTRIES } from "@/consts/methods.consts";
import { yesNoOptions } from "@/consts/schema.consts";
import { BANK_ENTRIES_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const CreateBankEntryModal = ({ disclosure }: any) => {
    const navigate = useNavigate()
    const { createDoc, loading } = useFrappeCreateDoc({ invalidateKeys: [BANK_ENTRIES_TAGS.LIST] })

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            source_account: Yup.string().required("From account is required"),
            destination_account: Yup.string().required("To account is required"),
            amount: Yup.string().required("Amount is required"),
            posting_date: Yup.string().required("Posting Date is required"),
            posting_time: Yup.string().required("Posting Time is required"),
            remark: Yup.string().required("Remark is required"),
            use_posting_date_as_clearance_date: Yup.boolean(),
            clearance_date: Yup.string().when("use_posting_date_as_clearance_date", {
                is: false, 
                then: (schema) => schema.required("Clearance Date is required"),
                otherwise: (schema) => schema.notRequired(),
            }),

        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("Bank Entry", values), {
                loading: "Creating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    disclosure.onClose();
                    formik.resetForm();
                    const docName = res?.name
                    const navigationPath = docName ? `/app/bank-entries/${docName}` : "/app/bank-entries"
                    navigate(navigationPath)
                    keyInvalidator([BANK_ENTRIES_TAGS.VIEW, BANK_ENTRIES_TAGS.LIST, BANK_ENTRIES_TAGS.JOURNAL_LIST])
                    return "Bank entry has been created successfully!";
                }
            });
        }
    })

    useEffect(() => {
        if (disclosure.isOpen) {
            const time = moment('7:00 PM', 'h:mm A').format('HH:mm')
            const date = moment().format('YYYY-MM-DD')
            formik.setFieldValue('posting_time', time)
            formik.setFieldValue('posting_date', date)
            formik.setFieldValue('use_posting_date_as_clearance_date', 1)
            formik.setFieldValue('clearance_date', date)
        }
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    const usePostingSateAsClearanceDate = get(formik.values, 'use_posting_date_as_clearance_date')

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Create New Bank Entry</DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4">
                    <FormInput
                        name="posting_date"
                        type="date"
                        formik={formik}
                        label="Posting Date"
                        isRequired
                    />

                    <FormInput
                        type="time"
                        name="posting_time"
                        formik={formik}
                        label="Posting Time"
                        isRequired
                    />

                    {/* <FormDropDown
                        options={yesNoOptions}
                        isDisabled={loading}
                        isRequired
                        label="Use Posting Date as Clearance Date"
                        name="use_posting_date_as_clearance_date"
                        formik={formik}

                    /> */}

                    <FormDropDown
                        method={BANK_ENTRIES.GET_SOURCE_ACCOUNTS}
                        isDisabled={loading}
                        isRequired
                        label="From Account"
                        name="source_account"
                        formik={formik}

                    />

                    <FormSearchableDropdown
                        isRequired
                        label="To Account"
                        name="destination_account"
                        formik={formik}
                        swrKey={BANK_ENTRIES_TAGS.GET_DESTINATION_ACCOUNTS}
                        swrConfig={{ revalidateIfStale: true }}
                        method={BANK_ENTRIES.GET_DESTINATION_ACCOUNTS} methodBody={{}}
                    />

                    <FormInput
                        type="number"
                        isDisabled={loading}
                        isRequired
                        label="Amount"
                        name="amount"
                        formik={formik}
                    />
                    <div className="flex items-end">
                        <FormCheckBox
                            formik={formik}
                            label="Use Posting Date as Clearance Date"
                            name="use_posting_date_as_clearance_date"
                        />
                    </div>
                    {!usePostingSateAsClearanceDate && <FormInput
                        name="clearance_date"
                        type="date"
                        formik={formik}
                        label="Clearance Date"
                        isRequired
                    />}
                </div>

                <FormTextArea
                    isDisabled={loading}
                    className=""
                    isRequired
                    label="Remark"
                    name="remark"
                    formik={formik}
                />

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

export default CreateBankEntryModal