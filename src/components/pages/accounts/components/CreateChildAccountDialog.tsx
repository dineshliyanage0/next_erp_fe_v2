import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import { htmlSanitizer } from "@/components/libs/libs";
import { ACCOUNT } from "@/consts/methods.consts";
import { ACCOUNTS_TAG } from "@/consts/tag.consts";
import { useNavigate } from "react-router-dom";
import { get } from "lodash";

const CreateChildAccountDialog = ({ createChildAccountDisclosure, parentAccountData }: any) => {
    const navigate = useNavigate();

    const { call, loading } = useFrappePostCall(ACCOUNT.CREATE_ACCOUNT, {
        invalidateKeys: [
            ACCOUNTS_TAG.LIST,
            ACCOUNTS_TAG.GET_PARENT_ACCOUNTS_DD,
            ACCOUNTS_TAG.GET_ACCOUNT_TREE
        ]
    })

    const formik = useFormik({
        enableReinitialize: true, 
        initialValues: {
            account_name: "",
            account_number: "",
            account_type: "",
            tax_rate: "",
            account_currency: "",
            balance_must_be: "",
            disabled: 0,
            is_group: 0,
            parent_account: get(parentAccountData, "name", "")
        },
        validationSchema: Yup.object({
            account_name: Yup
                .string()
                .required("Account Name is required"),

            parent_account: Yup
                .string()
                .required("Parent Account is required"),

            tax_rate: Yup
                .number()
                .typeError("Tax Rate must be a number")

        }),
        onSubmit: (values: any) => {
            toast.promise(call(values), {
                loading: "Saving",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res:any) {
                    createChildAccountDisclosure.onClose();
                    formik.resetForm();

                    navigate(`/app/accounts/${res?.message?.name}`)
                    return "Account created successfully.";
                }
            });
        }
    })

    useEffect(() => {
        if (!createChildAccountDisclosure.isOpen) {
            formik.resetForm();
        }
    }, [createChildAccountDisclosure.isOpen])

    return (
        <Dialog open={createChildAccountDisclosure.isOpen} onOpenChange={createChildAccountDisclosure.setIsOpen}>
            <DialogContent className="rounded-lg">
                <DialogHeader>
                    <DialogTitle>Create Child Account</DialogTitle>
                    <DialogDescription>
                        Create a new child account in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-3 py-4 max-h-[60vh] overflow-y-auto">
                    <FormInput
                        isRequired
                        isDisabled={loading}
                        label="Account Name"
                        name="account_name"
                        formik={formik}
                        type="text"
                    />

                    <FormInput
                        isDisabled={loading}
                        label="Account Number"
                        name="account_number"
                        formik={formik}
                        type="text"
                    />

                    <FormInput
                        isRequired
                        isDisabled
                        label="Parent Account"
                        name="parent_account"
                        formik={formik}
                        type="text"
                    />

                    <FormDropDown
                        isDisabled={loading}
                        options={accountTypes}
                        label="Account Type"
                        name="account_type"
                        formik={formik}
                    />

                    <FormInput
                        isDisabled={loading}
                        label="Tax Rate"
                        name="tax_rate"
                        formik={formik}
                        type="number"
                    />

                    <FormDropDown
                        label="Currency"
                        name="account_currency"
                        method={ACCOUNT.GET_ACCOUNT_CURRENCIES}
                        formik={formik}
                    />

                    <FormDropDown
                        isDisabled={loading}
                        options={balanceOptions}
                        label="Balance Must be"
                        name="balance_must_be"
                        formik={formik}
                    />

                    <FormDropDown
                        isDisabled={loading}
                        options={yesNoOptions}
                        label="Disable"
                        name="disabled"
                        formik={formik}
                    />

                    <FormDropDown
                        isDisabled={loading}
                        options={yesNoOptions}
                        label="Is Group"
                        name="is_group"
                        formik={formik}
                    />
                </div>

                <DialogFooter className="flex flex-col gap-3">
                    <Button disabled={loading} onClick={createChildAccountDisclosure.onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    );
};

export default CreateChildAccountDialog;

const accountTypes = [
    { label: "Accumulated Depreciation", value: "Accumulated Depreciation" },
    { label: "Asset Received But Not Billed", value: "Asset Received But Not Billed" },
    { label: "Bank", value: "Bank" },
    { label: "Cash", value: "Cash" },
    { label: "Chargeable", value: "Chargeable" },
    { label: "Capital Work in Progress", value: "Capital Work in Progress" },
    { label: "Cost of Goods Sold", value: "Cost of Goods Sold" },
    { label: "Current Asset", value: "Current Asset" },
    { label: "Current Liability", value: "Current Liability" },
    { label: "Depreciation", value: "Depreciation" },
    { label: "Direct Expense", value: "Direct Expense" },
    { label: "Direct Income", value: "Direct Income" },
    { label: "Equity", value: "Equity" },
    { label: "Expense Account", value: "Expense Account" },
    { label: "Expenses Included In Asset Valuation", value: "Expenses Included In Asset Valuation" },
    { label: "Expenses Included In Valuation", value: "Expenses Included In Valuation" },
    { label: "Fixed Asset", value: "Fixed Asset" },
    { label: "Income Account", value: "Income Account" },
    { label: "Indirect Expense", value: "Indirect Expense" },
    { label: "Indirect Income", value: "Indirect Income" },
    { label: "Liability", value: "Liability" },
    { label: "Payable", value: "Payable" },
    { label: "Receivable", value: "Receivable" },
    { label: "Round Off", value: "Round Off" },
    { label: "Stock", value: "Stock" },
    { label: "Stock Adjustment", value: "Stock Adjustment" },
    { label: "Stock Received But Not Billed", value: "Stock Received But Not Billed" },
    { label: "Service Received But Not Billed", value: "Service Received But Not Billed" },
    { label: "Tax", value: "Tax" },
    { label: "Temporary", value: "Temporary" }
]

const balanceOptions = [
    { "label": "Debit", "value": "Debit" },
    { "label": "Credit", "value": "Credit" },
]

const yesNoOptions = [
    { "label": "Yes", "value": 1 },
    { "label": "No", "value": 0 },
]


