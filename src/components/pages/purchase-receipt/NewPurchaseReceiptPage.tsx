import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { DropdownOption } from "@/components/common/form-components/types/forms.types";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { COMMON } from "@/consts/methods.consts.ts";
import { PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts.ts";
import { useFormik } from "formik";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import NewItemListDataTable from "./components/NewItemListDataTable";

const NewPurchaseReceiptPage = () => {
    const navigate = useNavigate()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [PURCHASE_RECEIPT_TAGS.LIST]
    });

    const formik = useFormik({
        initialValues: {
            supplier: "",
            "naming_series": "MAT-PRE-.YYYY.-",
            "posting_date": moment().format('YYYY-MM-DD'),
            "posting_time": moment().format('HH:mm'),
            "apply_discount_on": "Grand Total",
            "custom_tax_included_in_basic_rate": 1,
            "custom_is_tax_invoice": 1,
            "items": [],
            "set_posting_time": false
        },
        validationSchema: Yup.object({
            supplier: Yup
                .string()
                .required("Supplier is required"),

            naming_series: Yup
                .string()
                .required("Series is required"),

            posting_date: Yup
                .string()
                .required("Posting Date is required"),

            posting_time: Yup
                .string()
                .required("Posting Time is required"),

        }),
        onSubmit: (values) => {
            const { items, ...rest } = values

            if (items.length === 0) {
                toast.warning("Please add at least one item")
                return
            }

            const discount_amount = get(values, 'discount_amount', 0)

            toast.promise(createDoc('Purchase Receipt', {
                ...values,
                discount_amount: +discount_amount

            }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    console.log(res, 'res')
                    navigate(`/app/purchase-receipt/${res?.name}`, { replace: true })
                    return "Purchase Receipt has been created successfully.";
                },
                finally() {
                    return
                },
            });
        }
    });

    const isEditablePostingDateAndTime = !get(formik.values, 'set_posting_time', false)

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
                title="Purchase Receipt"
                subtitle="Purchasing"
                actions={pageActions}
            />

            <div className="grid md:grid-cols-2 gap-3">
                <Panel disabled={loading} title={"Purchase Receipt Information"} >
                    <div className="grid grid-cols-2 gap-3">
                        <FormSearchableDropdown
                            isDisabled={loading}
                            isRequired
                            label="Supplier"
                            name="supplier"
                            formik={formik}
                            method={COMMON.SEARCH}
                            methodBody={{
                                "doctype": "Supplier",
                                "reference_doctype": "Purchase Receipt",
                                "page_length": 10,

                            }}
                            swrKey={PURCHASE_RECEIPT_TAGS.PURCHASE_RECEIPT_SUPPLIER_DD}
                            swrConfig={{ revalidateIfStale: true }}
                        />

                        <FormDropDown
                            isRequired
                            options={series}
                            label="Series"
                            name="naming_series"
                            formik={formik}
                        />

                        <FormDropDown
                            isDisabled={loading}
                            label="Apply Discount On"
                            name="apply_discount_on"
                            formik={formik}
                            options={DISCOUNT_OPTIONS}
                        />
                    </div>

                    <div className="flex flex-col gap-3 mt-3" >
                        <FormCheckBox
                            isDisabled={loading}
                            label="Tax included in Basic Rate?"
                            name="custom_tax_included_in_basic_rate"
                            formik={formik}
                        />

                        <FormCheckBox
                            isDisabled={loading}
                            label="Is Tax Invoice?"
                            name="custom_is_tax_invoice"
                            formik={formik}
                        />
                    </div>
                </Panel>

                <Panel disabled={loading} title={"Date & Time"}>
                    <div className="grid grid-cols-2 gap-3">
                        <FormInput
                            isRequired
                            type="date"
                            isDisabled={isEditablePostingDateAndTime}
                            label="Posting Date"
                            name="posting_date"
                            formik={formik}
                        />

                        <FormInput
                            isRequired
                            type="time"
                            isDisabled={isEditablePostingDateAndTime}
                            label="Posting Time"
                            name="posting_time"
                            formik={formik}
                        />

                        <div className="md:mt-5">
                            <FormCheckBox
                                label="Edit posting Date and Time"
                                name="set_posting_time"
                                formik={formik}
                            />
                        </div>

                    </div>
                </Panel>
            </div>

            <div className="mt-3">
                <NewItemListDataTable parentFormik={formik} />
            </div>
        </>
    )
}

export default NewPurchaseReceiptPage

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

const series = [
    { value: 'MAT-PRE-.YYYY.-', label: 'MAT-PRE-.YYYY.-' },
    { value: 'MAT-PR-RET-.YYYY.-', label: 'MAT-PR-RET-.YYYY.-' }
]