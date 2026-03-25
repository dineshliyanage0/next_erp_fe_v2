import { NewVehicleBase } from "@/classes/NewVehicleBase";
import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { htmlSanitizer } from "@/components/libs/libs";
import { COMMON, SALES_INVOICE } from "@/consts/methods.consts";
import { SALES_INVOICE_RETURN_TAG, SALES_INVOICE_TAG, SHIFT_TAG } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc, useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import moment from "moment";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import CreateNewCustomerDialog from "../customer/components/CreateNewCustomerDialog";
import NewItemListDataTable from "./components/NewItemListDataTable";

const NewSalesInvoiceReturnPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const customerDisclosure = useDisclosure()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [SALES_INVOICE_TAG.LIST, SHIFT_TAG.CARDS_INVOICE_LIST, SHIFT_TAG.CASH_INVOICE_LIST, SHIFT_TAG.CREDIT_INVOICE_LIST, SHIFT_TAG.NUMBER_CARD_VALUES]
    });

    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const formik = useFormik({
        initialValues: {
            "posting_date": moment().format('YYYY-MM-DD'),
            "posting_time": moment().format('HH:mm'),
            "due_date": moment().format('YYYY-MM-DD'),
            "naming_series": "ACC-SINV-.YYYY.-",
            "update_billed_amount_in_delivery_note": 1,
            "update_outstanding_for_self": 0,
            "is_return": 1,
            "custom_with_payment": 0,
            "items": [],
            "custom_vehicle": "",
            "_type": "create",
        },
        validationSchema: Yup.object({
            customer: Yup.string().required("Customer is required"),
            naming_series: Yup.string().required("Series is required"),
            posting_date: Yup.string().required("Posting Date is required"),
            posting_time: Yup.string().required("Posting Time is required"),
            due_date: Yup.string().required("Payment Due Date is required"),

        }),
        onSubmit: (values) => {
            if (values.items.length === 0) {
                toast.warning('Please select at least one item')
                return
            }

            const modifiedValues = {
                ...values,
                due_date: moment(get(values, 'due_date')).format('YYYY-MM-DD'),
                discount_amount: +get(values, 'discount_amount', 0) || 0,
                posting_date: moment(get(values, 'posting_date')).format('YYYY-MM-DD'),
                docstatus: values._type === 'save&new' ? 1 : 0
            }

            const updatedItems = modifiedValues.items.map((item: any) => {
                const { price_list_rate, ...updatedValues } = item;
                return isPricingRuleEnabled ? updatedValues : item;
            });

            const finalValues = {
                ...modifiedValues,
                items: updatedItems
            };

            toast.promise(createDoc('Sales Invoice', finalValues), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {

                    if (values._type === "create") {
                        navigate(`/app/invoice-return/${get(response, 'name')}`, { replace: true })
                    }
                    else if (values._type === "save&new") {

                        formik.resetForm({
                            values: {
                                posting_date: moment().format('YYYY-MM-DD'),
                                posting_time: moment().format('HH:mm'),
                                due_date: moment().format('YYYY-MM-DD'),
                                naming_series: "ACC-SINV-.YYYY.-",
                                items: [],
                                custom_vehicle: "",
                                _type: "create",
                                update_billed_amount_in_delivery_note: 1,
                                is_return: 1,
                                custom_with_payment: 0,
                                update_outstanding_for_self: 0
                            }
                        });
                    }

                    keyInvalidator([SALES_INVOICE_TAG.LIST, SALES_INVOICE_RETURN_TAG.LIST, SALES_INVOICE_TAG.LIST, 'sales-invoice-view'])
                    return "Sales Invoice Return has been created successfully.";
                }
            });
        }
    });


    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: () => {
                formik.setFieldValue("_type", "create");
                formik.submitForm();
            },
            buttonVariant: 'default'
        },
        {
            text: "Save & New",
            onClick: () => {
                formik.setFieldValue("_type", "save&new");
                formik.submitForm();
            },
            buttonVariant: 'default'
        },
        {
            text: "Cancel",
            onClick: () => {
            },
            buttonVariant: "destructive"
        }
    ]

    const isEditablePostingDateAndTime = !get(formik.values, 'set_posting_time', false)

    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Sales Invoice Return" subtitle="Accounting"
                actions={pageActions} />

            <CreateNewCustomerDialog
                disclosure={customerDisclosure}
                invalidateKeys={[SALES_INVOICE_TAG.CUSTOMER]}
                autoNavigate={false}
            />

            <div className="grid grid-cols-2 gap-3">
                <Panel disabled={loading} classNames="grid grid-cols-1 md:grid-cols-2 gap-3"
                    title={"Invoice Information"}>
                    <FormSearchableDropdown
                        isRequired
                        label="Customer"
                        name="customer"
                        formik={formik}
                        onNewItemSelected={customerDisclosure.onOpen}
                        newItemText="New Customer"
                        swrKey="sales-invoice-customer"
                        swrConfig={{ revalidateIfStale: true }}
                        method={COMMON.SEARCH} methodBody={{
                            "doctype": "Customer",
                            "reference_doctype": "Sales Invoice",
                            "page_length": 10

                        }} />
                    <FormInput label="Customer Reference" formik={formik} name="custom_customer_reference" />

                    <FormDropDown isRequired options={series} label="Series" name="naming_series" formik={formik} />

                    <div className="md:mt-5">
                        <FormCheckBox label="Include Payment (Cash)" formik={formik} name="custom_with_payment" />
                    </div>
                </Panel>

                <Panel disabled={loading} classNames="grid grid-cols-1 md:grid-cols-2 gap-3" title={"Date & Time"}>
                    <FormInput type="date" isDisabled={isEditablePostingDateAndTime} label="Posting Date" name="posting_date"
                        formik={formik} isRequired />
                    <FormInput type="time" isDisabled={isEditablePostingDateAndTime} label="Posting Time"
                        name="posting_time" formik={formik} isRequired />
                    <FormInput type="date" label="Payment Due Date" name="due_date" formik={formik} isRequired />
                    <div className="md:mt-5">
                        <FormCheckBox label="Edit posting Date and Time" name="set_posting_time" formik={formik} />
                    </div>

                </Panel>
            </div>

            <div className="mt-3">
                <NewItemListDataTable parentLoading={loading} parentFormik={formik} />
            </div>
        </>
    )
}

export default NewSalesInvoiceReturnPage

const series = [
    { value: 'ACC-SINV-.YYYY.-', label: 'ACC-SINV-.YYYY.-' },
    { value: 'ACC-SINV-RET-.YYYY.-', label: 'ACC-SINV-RET-.YYYY.-' }
]


