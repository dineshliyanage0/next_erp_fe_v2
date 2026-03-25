import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import { DropdownOption } from "@/components/common/form-components/types/forms.types";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import PurchaseInvoiceLines from "@/components/pages/purchase-invoice/components/PurchaseInvoiceLines.tsx";
import { COMMON, SERVICE_INVOICE } from "@/consts/methods.consts.ts";
import { PURCHASE_INVOICE_TAGS, SALES_INVOICE_TAG } from "@/consts/tag.consts.ts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewPurchaseInvoiceReturnPage = () => {
    const navigate = useNavigate()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [SALES_INVOICE_TAG.LIST, SERVICE_INVOICE.LIST]
    });

    const formik = useFormik({
        initialValues: {
            supplier: "",
            posting_date: moment().format('MM/DD/YYYY'),
            due_date: moment().format('MM/DD/YYYY'),
            apply_discount_on: "Grand Total",
            custom_tax_included_in_basic_rate: 1,
            custom_is_tax_invoice: 1,
            update_billed_amount_in_delivery_note: 1,
            update_outstanding_for_self: 0,
            is_return: 1,
            items: [],
            set_posting_time: false
        },
        validationSchema: Yup.object({
            supplier: Yup.string().required("Supplier is required"),
            due_date: Yup.string().required("Due Date is required"),
            posting_date: Yup.string().required("Posting Date is required"),
            bill_no: Yup.string().required("Supplier invoice No. is required"),
            bill_date: Yup.string().required("Supplier invoice Date is required"),
        }),
        onSubmit: (values) => {
            const { items, ...rest } = values

            if (items.length === 0) {
                toast.warning("Please add at least one item")
                return
            }

            toast.promise(createDoc('Purchase Invoice', {
                ...values,
                schedule_date: moment(get(values, 'schedule_date')).format('YYYY-MM-DD'),
                transaction_date: moment(get(values, 'transaction_date')).format('YYYY-MM-DD'),
                discount_amount: get(values, 'discount_amount')
            }), {
                loading: 'Saving...',
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res: any) {
                    console.log(res, 'res')
                    navigate(`/app/purchase-invoice-return/${res?.name}`, { replace: true })
                    return "Purchase Invoice Return has been created successfully.";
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
            },
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader isLoading={loading} enableBackButton title="Purchase Invoice Return" subtitle="Purchasing"
                actions={pageActions} />

            <div className="grid md:grid-cols-3 gap-3">
                <Panel disabled={loading} title={"Business Partner Information"}>
                    <div className="flex flex-col gap-3">
                        <FormSearchableDropdown isDisabled={loading} isRequired label="Supplier" name="supplier"
                            formik={formik} method={COMMON.SEARCH} methodBody={{
                                "doctype": "Supplier",
                                "reference_doctype": "Purchase Invoice",
                                "page_length": 10,

                            }} swrKey={PURCHASE_INVOICE_TAGS.PURCHASE_INVOICE_SUP_DD} swrConfig={{ revalidateIfStale: true }} />

                        <FormInput
                            isDisabled={loading}
                            name="custom_customer_reference"
                            formik={formik}
                            label="Supplier Reference"
                        />

                        <FormDropDown
                            isRequired
                            isDisabled={loading}
                            label="Apply Discount On"
                            name="apply_discount_on"
                            formik={formik}
                            options={DISCOUNT_OPTIONS} />

                        <FormCheckBox
                            isDisabled={loading}
                            label="Tax included in Basic Rate?"
                            name="custom_tax_included_in_basic_rate"
                            formik={formik} />
                        <FormCheckBox
                            isDisabled={loading}
                            label="Is Tax Invoice?"
                            name="custom_is_tax_invoice"
                            formik={formik} />
                    </div>
                </Panel>
                <div className="md:col-span-2">
                    <Panel disabled={loading} title={"Invoice Information"}>
                        <div className="grid grid-cols-2 gap-3">
                            <FormDatePicker isDisabled={!formik.values.set_posting_time} label={"Posting Date"}
                                name={"posting_date"} formik={formik} />
                            <FormDatePicker label={"Due Date"} name={"due_date"} formik={formik} />
                            <FormTextArea label="Remarks" name="remarks" formik={formik} height="h-[100px]" />
                            <FormCheckBox classNames="mt-5" formik={formik} name="set_posting_time" label="Edit Posting Date" />

                            <FormInput isRequired isDisabled={loading} name="bill_no" formik={formik} label="Supplier Invoice No (Bill No)" />
                            <FormInput isRequired type="date" isDisabled={loading} name="bill_date" formik={formik} label="Supplier Invoice Date (Bill Date)" />
                        </div>
                    </Panel>
                </div>
            </div>

            <div className="mt-3">
                <PurchaseInvoiceLines parentFormik={formik} />
            </div>
        </>
    )
}

export default NewPurchaseInvoiceReturnPage


const DISCOUNT_OPTIONS: DropdownOption[] = [
    {
        label: "Net Total",
        value: "Net Total"
    },
    {
        label: "Grand Total",
        value: "Grand Total"
    }
]