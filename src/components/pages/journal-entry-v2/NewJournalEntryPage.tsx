import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import { DropdownOption } from "@/components/common/form-components/types/forms.types";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs"
import { JOURNAL_ENTRY_METHODS } from "@/consts/methods.consts.ts";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import AccountingEntriesLines from "./components/AccountingEntriesLines";
import { JOURNAL_ENTRY_TAGS } from "@/consts/tag.consts";

const NewJournalEntryPage = () => {
    const navigate = useNavigate()

    const { call, loading } = useFrappePostCall(JOURNAL_ENTRY_METHODS.CREATE_JOURNAL_ENTRY, {
        invalidateKeys: [
            JOURNAL_ENTRY_TAGS.LIST,
            JOURNAL_ENTRY_TAGS.VIEW
        ]
    })

    const formik = useFormik({
        initialValues: {
            accounting_entries: [],
        },
        validationSchema: Yup.object({
            voucher_type: Yup.string()
                .required('Entry Type is required'),

            naming_series: Yup.string()
                .required('Series is required'),

            posting_date: Yup.date()
                .required('Posting Date is required')
                .typeError('Posting Date must be a valid date'),

            cheque_no: Yup.string()
                .nullable(),

            cheque_date: Yup.date()
                .nullable()
                .typeError('Reference Date must be a valid date'),

            bill_no: Yup.string()
                .nullable(),

            bill_date: Yup.date()
                .nullable()
                .typeError('Bill Date must be a valid date'),

            due_date: Yup.date()
                .nullable()
                .typeError('Due Date must be a valid date'),

            mode_of_payment: Yup.string()
                .nullable(),

            is_opening: Yup.string()
                .nullable(),

            user_remark: Yup.string()
                .nullable()

        }),
        onSubmit: (values) => {
            const { accounting_entries } = values

            if (accounting_entries.length === 0) {
                toast.warning("Please add at least one Account entry")
                return
            }

            toast.promise(call({
                ...values
            }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    navigate(`/app/journal-entries/${res?.message}`, { replace: true })
                    return "Journal Entry has been created successfully.";
                },
                finally() {
                    return
                },
            });
        }
    });

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            onClick: () => {
                formik.resetForm()
            },
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader
                isLoading={loading}
                enableBackButton
                title="Journal Entry"
                subtitle="Accounting"
                actions={pageActions}
            />

            <div className="grid grid-cols-2 gap-3">
                <Panel disabled={loading} title={"Journal Entry Information"} classNames="grid grid-cols-1 md:grid-cols-2 gap-3">


                    <FormDropDown
                        isRequired
                        isDisabled={loading}
                        label="Entry Type"
                        name="voucher_type"
                        formik={formik}
                        options={ENTRY_TYPE_OPTIONS} />

                    <FormDropDown
                        isRequired
                        isDisabled={loading}
                        label="Series"
                        name="naming_series"
                        formik={formik}
                        options={NAMING_SERIES_OPTIONS} />

                    <FormInput
                        isRequired
                        isDisabled={loading}
                        name="posting_date"
                        formik={formik}
                        type="date"
                        label="Posting Date"
                    />

                    <FormDropDown
                        isDisabled={loading}
                        label="Mode of Payment"
                        name="mode_of_payment"
                        formik={formik}
                        method={JOURNAL_ENTRY_METHODS.GET_MODE_PAYMENTS_LIST_DD}
                    />

                    <FormDropDown
                        isDisabled={loading}
                        label="Is Opening"
                        name="is_opening"
                        formik={formik}
                        options={IS_OPENING_OPTIONS}
                    />


                </Panel>

                <Panel disabled={loading} title={"Reference and Bill Information"} classNames="grid grid-cols-1 md:grid-cols-2 gap-3">

                    <FormInput
                        isDisabled={loading}
                        name="cheque_no"
                        formik={formik}
                        label="Reference Number"
                    />

                    <FormInput
                        isDisabled={loading}
                        name="cheque_date"
                        formik={formik}
                        type="date"
                        label="Reference Date"
                    />

                    <FormInput
                        isDisabled={loading}
                        name="bill_no"
                        formik={formik}
                        label="Bill No"
                    />

                    <FormInput
                        isDisabled={loading}
                        name="bill_date"
                        formik={formik}
                        type="date"
                        label="Bill Date"
                    />

                    <FormInput
                        isDisabled={loading}
                        name="due_date"
                        formik={formik}
                        type="date"
                        label="Due Date"
                    />


                    <FormTextArea
                        label="User Remark"
                        name="user_remark"
                        formik={formik}
                        height="h-[100px]"
                    />
                </Panel>
            </div>

            <div className="mt-3">
                <AccountingEntriesLines parentFormik={formik} loading={loading} />
            </div>
        </>
    )
}

export default NewJournalEntryPage

const ENTRY_TYPE_OPTIONS: DropdownOption[] = [
    { label: "Journal Entry", value: "Journal Entry" },
    { label: "Inter Company Journal Entry", value: "Inter Company Journal Entry" },
    { label: "Bank Entry", value: "Bank Entry" },
    { label: "Cash Entry", value: "Cash Entry" },
    { label: "Credit Card Entry", value: "Credit Card Entry" },
    { label: "Debit Note", value: "Debit Note" },
    { label: "Credit Note", value: "Credit Note" },
    { label: "Contra Entry", value: "Contra Entry" },
    { label: "Excise Entry", value: "Excise Entry" },
    { label: "Write Off Entry", value: "Write Off Entry" },
    { label: "Opening Entry", value: "Opening Entry" },
    { label: "Depreciation Entry", value: "Depreciation Entry" },
    { label: "Exchange Rate Revaluation", value: "Exchange Rate Revaluation" },
    { label: "Exchange Gain Or Loss", value: "Exchange Gain Or Loss" },
    { label: "Deferred Revenue", value: "Deferred Revenue" },
    { label: "Deferred Expense", value: "Deferred Expense" },
]

const NAMING_SERIES_OPTIONS: DropdownOption[] = [
    { label: "ACC-JV-.YYYY.-", value: "ACC-JV-.YYYY.-" },
]

const IS_OPENING_OPTIONS: DropdownOption[] = [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
]
