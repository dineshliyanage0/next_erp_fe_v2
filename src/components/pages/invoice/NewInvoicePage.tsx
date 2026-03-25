import { NewVehicleBase } from "@/classes/NewVehicleBase";
import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import MessageBox from "@/components/common/message-box/MessageBox";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { htmlSanitizer } from "@/components/libs/libs";
import NewItemListDataTable from "@/components/pages/invoice/components/NewItemListDataTable.tsx";
import { COMMON, CUSTOMER, SALES_INVOICE } from "@/consts/methods.consts";
import { CUSTOMER_TAGS, SALES_INVOICE_TAG, SHIFT_TAG } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc, useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import CreateNewCustomerDialog from "../customer/components/CreateNewCustomerDialog";
import FormTextArea from "@/components/common/form-components/FormTextArea";

const NewInvoicePage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const vehicleBase = new NewVehicleBase()

    const customerDisclosure = useDisclosure()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [SALES_INVOICE_TAG.LIST, SHIFT_TAG.CARDS_INVOICE_LIST, SHIFT_TAG.CASH_INVOICE_LIST, SHIFT_TAG.CREDIT_INVOICE_LIST, SHIFT_TAG.NUMBER_CARD_VALUES]
    });

    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const shiftDate = searchParams.get('shift_date');

    const formik = useFormik({
        initialValues: {
            "posting_date": moment().format('YYYY-MM-DD'),
            "posting_time": moment().format('HH:mm'),
            "due_date": moment().format('YYYY-MM-DD'),
            "naming_series": "ACC-SINV-.YYYY.-",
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
            due_date: Yup.string().required("Payment Due Date is required")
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
                        navigate(`/app/invoice/${get(response, 'name')}`, { replace: true })
                    }
                    else if (values._type === "save&new") {

                        formik.resetForm({
                            values: {
                                posting_date: moment().format('YYYY-MM-DD'),
                                posting_time: moment().format('HH:mm'),
                                due_date: moment().format('YYYY-MM-DD'),
                                naming_series: "ACC-SINV-.YYYY.-",
                                custom_with_payment: 0,
                                items: [],
                                custom_vehicle: "",
                                _type: "create",
                            }
                        });
                    }

                    keyInvalidator([SALES_INVOICE_TAG.LIST])
                    return "Sales Invoice has been created successfully.";
                }
            });
        }
    });

    const { data: paymentTerms, isLoading: paymentTermsLoading } = useFrappeGetCall(
        SALES_INVOICE.GET_PAYMENT_TERMS,
        {
            customer: (formik.values as any).customer,
            posting_date: (formik.values as any).posting_date
        },
        SALES_INVOICE_TAG.GET_PAYMENT_TERMS + (formik.values as any).customer + (formik.values as any).posting_date
    )

    const termsData = get(paymentTerms, 'message', {})
    const isPaymentTermsAvailable = get(termsData, 'is_terms_available', false)
    const calculatedDueDate = get(termsData, 'due_date');

    const { data: creditLimitData } = useFrappeGetCall(
        CUSTOMER.GET_CUSTOMER_CREDIT_LIMIT_STATUS,
        { id: (formik.values as any).customer },
        (formik.values as any).customer ? CUSTOMER_TAGS.GET_CREDIT_LIMIT_STATUS + (formik.values as any).customer : null,
        { revalidateIfStale: true }
    )
    const creditLimitMsg = get(creditLimitData, "message", "") || ""

    useEffect(() => {
        const customer = (formik.values as any).customer;

        if (customer && isPaymentTermsAvailable && !paymentTermsLoading) {
            formik.setFieldValue('due_date', calculatedDueDate);
        }
        else {
            formik.setFieldValue('due_date', moment().format('YYYY-MM-DD'),);
        }
    }, [
        (formik.values as any).customer,
        (formik.values as any).posting_date,
        isPaymentTermsAvailable,
        calculatedDueDate,
        paymentTermsLoading
    ]);


    useEffect(() => {
        if (shiftDate) {
            formik.setFieldValue('set_posting_time', true);
            formik.setFieldValue('posting_date', shiftDate);
        }

    }, [JSON.stringify(shiftDate)])

    const dueWithin = get(formik, 'values.due_within');
    const posting_date = get(formik, 'values.posting_date');

    useEffect(() => {

        if (dueWithin && posting_date) {
            const date = moment(posting_date);

            const unitMap: any = {
                '1w': { value: 1, unit: 'weeks' },
                '2w': { value: 2, unit: 'weeks' },
                '3w': { value: 3, unit: 'weeks' },
                '1m': { value: 1, unit: 'months' },
                '2m': { value: 2, unit: 'months' },
                '3m': { value: 3, unit: 'months' }
            };

            const config = unitMap[dueWithin];

            if (config) {
                const calculatedDate = date.add(config.value, config.unit).format('YYYY-MM-DD');
                formik.setFieldValue('due_date', calculatedDate);
            }
        }
    }, [dueWithin, posting_date]);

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
            <PageHeader enableBackButton isLoading={loading} title="Sales Invoice" subtitle="Accounting"
                actions={pageActions} />

            <CreateNewCustomerDialog
                disclosure={customerDisclosure}
                invalidateKeys={[SALES_INVOICE_TAG.CUSTOMER]}
                autoNavigate={false}
            />

            {creditLimitMsg ? (
                <MessageBox title="Credit Limit Warning" type="error">
                    <p>{`${creditLimitMsg}`}</p>
                </MessageBox>
            ) : <></>}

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
                    <FormTextArea label="Remarks" formik={formik} name="remarks" />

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
                    <FormDropDown options={dueDateOptions} label="Due Within"
                        name="due_within" formik={formik} />
                </Panel>
            </div>

            <div className="mt-3">
                <NewItemListDataTable parentLoading={loading} parentFormik={formik} />
            </div>
        </>
    )
}

export default NewInvoicePage

const series = [
    { value: 'ACC-SINV-.YYYY.-', label: 'ACC-SINV-.YYYY.-' },
    { value: 'ACC-SINV-RET-.YYYY.-', label: 'ACC-SINV-RET-.YYYY.-' }
]


const dueDateOptions = [
    {
        "label": "One Week",
        "value": "1w"
    },
    {
        "label": "Two Week",
        "value": "2w"
    },
    {
        "label": "Three Week",
        "value": "3w"
    },
    {
        "label": "One Month",
        "value": "1m"
    },
    {
        "label": "Two Month",
        "value": "2m"
    },
    {
        "label": "Three Month",
        "value": "3m"
    }
]