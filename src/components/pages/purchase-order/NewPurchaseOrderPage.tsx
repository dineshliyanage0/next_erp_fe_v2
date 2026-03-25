import FormCheckBox from "@/components/common/form-components/FormCheckBox";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import { DropdownOption } from "@/components/common/form-components/types/forms.types";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import PurchaseOrderLines from "@/components/pages/purchase-order/components/PurchaseOrderLines.tsx";
import { COMMON } from "@/consts/methods.consts.ts";
import { PURCHASE_ORDER_TAGS } from "@/consts/tag.consts.ts";
import { useFormik } from "formik";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import moment from "moment/moment";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewPurchaseOrderPage = () => {
    const navigate = useNavigate()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [PURCHASE_ORDER_TAGS.LIST]
    });

    const formik = useFormik({
        initialValues: {
            supplier: "",
            transaction_date: moment().format('MM/DD/YYYY'),
            schedule_date: moment().format('MM/DD/YYYY'),
            custom_supplier_reference: "",
            remarks: "",
            items: [],
            apply_discount_on: "Grand Total",
            custom_tax_included_in_basic_rate: 1,
            custom_is_tax_invoice: 1
        },
        validationSchema: Yup.object({
            supplier: Yup.string().required("Supplier is required"),
            schedule_date: Yup.string().required("Delivery Date is required"),
            transaction_date: Yup.string().required("Order Date is required"),
        }),
        onSubmit: (values) => {
            if (values.items.length === 0) {
                toast.warning("Please add item")
                return
            }

            const transacDate = moment(get(values, 'transaction_date'))
            const scheduDate = moment(get(values, 'schedule_date'))

            if (scheduDate.isBefore(transacDate)) {
                toast.warning("Order Date should be equal or less than Delivery Date")
                return
            }

            const { items, ...rest } = values

            const modifiedValues = items.map(({ amount, unit_price, ...rest }: any) => rest);

            toast.promise(createDoc('Purchase Order', {
                ...rest,
                discount_amount: +get(values, 'discount_amount', 0) || 0,
                schedule_date: moment(get(values, 'schedule_date')).format('YYYY-MM-DD'),
                transaction_date: moment(get(values, 'transaction_date')).format('YYYY-MM-DD'), items: modifiedValues
            }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    navigate(`/app/purchase-order/${get(res, 'name')}`, { replace: true })
                    return "Purchase order has been created successfully.";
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
            <PageHeader enableBackButton isLoading={loading} title="Purchase Order" subtitle="Purchasing"
                actions={pageActions} />

            <div className="grid md:grid-cols-3 gap-3">
                <Panel disabled={loading} title={"Business Partner Information"} classNames="gap-3">
                    <div className="flex flex-col gap-3">
                        <FormSearchableDropdown
                            isDisabled={loading}
                            isRequired
                            label="Supplier"
                            name="supplier"
                            formik={formik}
                            method={COMMON.SEARCH}
                            methodBody={{
                                "doctype": "Supplier",
                                "reference_doctype": "Purchase Order",
                                "page_length": 10,

                            }}
                            swrKey={PURCHASE_ORDER_TAGS.PURCHASE_ORDER_SUP_DD}
                            swrConfig={{ revalidateIfStale: true }} />
                        <FormInput label="Supplier Ref. No." name="custom_supplier_reference" formik={formik} />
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
                    <Panel disabled={loading} title={"Extra Information"}>
                        <div className="grid grid-cols-2 gap-3">
                            <FormDatePicker isRequired label={"Order Date"} name={"transaction_date"} formik={formik} />
                            <FormDatePicker isRequired label={"Delivery Date"} name={"schedule_date"} formik={formik} />
                            <FormTextArea label="Remarks" name="custom_remarks" formik={formik} height="h-[160px]" />
                        </div>
                    </Panel>
                </div>
            </div>

            <div className="mt-3">
                <PurchaseOrderLines parentFormik={formik} />
            </div>
        </>
    )
}

export default NewPurchaseOrderPage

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