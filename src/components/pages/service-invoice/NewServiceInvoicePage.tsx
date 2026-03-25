import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { htmlSanitizer } from "@/components/libs/libs";
import NewItemListDataTable from "@/components/pages/service-invoice/components/NewItemListDataTable.tsx";
import { COMMON, COMPANY, CUSTOMER, SALES_INVOICE } from "@/consts/methods.consts";
import { COMPANY_TAGS, CUSTOMER_TAGS, SERVICE_INVOICE_TAGS, SERVICE_MGT_TAGS } from "@/consts/tag.consts";
import { customeJsonParser, getNumber } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappeCreateDoc, useFrappeGetCall, useFrappeGetDoc } from "frappe-react-hooks";
import { get } from "lodash";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import CreateNewVehicleDialog from "../vehicle/components/CreateNewVehicleDialog";
import { NewVehicleBase } from "@/classes/NewVehicleBase";
import CreateNewCustomerDialog from "../customer/components/CreateNewCustomerDialog";
import MessageBox from "@/components/common/message-box/MessageBox";

const NewServiceInvoicePage = () => {
    const navigate = useNavigate();
    const vehicleBase = new NewVehicleBase()

    const vehicleDisclosure = useDisclosure()
    const customerDisclosure = useDisclosure()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [SERVICE_INVOICE_TAGS.LIST]
    });

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const useVehicleOwnerAsCustomer = Boolean(get(companySettings, "message.use_vehicle_owner_for_service_invoices", false))
    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const formik = useFormik({
        initialValues: {
            "posting_date": moment().format('YYYY-MM-DD'),
            "posting_time": moment().format('HH:mm'),
            "due_date": moment().format('YYYY-MM-DD'),
            "naming_series": "ACC-SINV-.YYYY.-",
            "items": [],
            "custom_vehicle": "",
            "custom_with_payment": 0
        },
        validationSchema: Yup.object({
            customer: Yup.string().required("Customer is required"),
            naming_series: Yup.string().required("Series is required"),
            posting_date: Yup.string().required("Posting Date is required"),
            posting_time: Yup.string().required("Posting Time is required"),
            due_date: Yup.string().required("Payment Due Date is required"),
            current_odometer: Yup.number().typeError("Current Odometer must be a number"),
            next_service_at: Yup.number().typeError("Next Service at must be a number")
        }),
        onSubmit: (values) => {
            if (values.items.length === 0) {
                toast.warning('Please select at least one item')
                return
            }

            const modifiedValues = {
                ...values,
                custom_type: "Service",
                update_stock: 1,
                due_date: moment(get(values, 'due_date')).format('YYYY-MM-DD'),
                discount_amount: +get(values, 'discount_amount', 0) || 0,
                posting_date: moment(get(values, 'posting_date')).format('YYYY-MM-DD')
            }

            const updatedItems = modifiedValues.items.map((item: any) => {
                const { price_list_rate, net_rate, ...updatedValues } = item;
                return isPricingRuleEnabled ? updatedValues : item;
            });

            const finalValues = {
                ...modifiedValues,
                items: updatedItems
            };

            toast.promise(createDoc('Sales Invoice', finalValues), {
                loading: 'Saving...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return htmlSanitizer(message?.message || error.message || "An error occurred");
                },
                success(response) {
                    navigate(`/app/service-invoice/${get(response, 'name')}`, { replace: true })
                    return "Sales Invoice has been created successfully.";
                },
                finally() {
                    return
                },
            });
        }
    });

    const vehicleSwr = `${SERVICE_MGT_TAGS.GET_VEHICLE}-${formik.values?.custom_vehicle}`
    const { data: vehicle, isLoading, isValidating } = useFrappeGetDoc(
        "Vehicle",
        formik.values?.custom_vehicle,
        formik.values?.custom_vehicle ? vehicleSwr : null
    )

    const { data: creditLimitData } = useFrappeGetCall(
        CUSTOMER.GET_CUSTOMER_CREDIT_LIMIT_STATUS,
        { id: (formik.values as any).customer },
        (formik.values as any).customer ? CUSTOMER_TAGS.GET_CREDIT_LIMIT_STATUS + (formik.values as any).customer : null,
        { revalidateIfStale: true }
    )
    const creditLimitMsg = get(creditLimitData, "message", "") || ""

    useEffect(() => {
        if (vehicle?.custom_ownership && useVehicleOwnerAsCustomer) {
            formik.setFieldValue("customer", vehicle.custom_ownership)
        }
    }, [vehicle, isLoading, isValidating])

    useEffect(() => {
        if (get(formik.values, "custom_current_odometer") == 0 || get(formik.values, "custom_current_odometer")) {
            formik.setFieldValue("custom_next_service_at", getNumber(get(formik.values, "custom_current_odometer")) + 5000)
        }
    }, [get(formik.values, "custom_current_odometer")])

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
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
            <CreateNewVehicleDialog
                disclosure={vehicleDisclosure}
                invalidateKeys={["vehicle-search"]}
                autoNavigate={false}
                base={vehicleBase} />

            <CreateNewCustomerDialog
                disclosure={customerDisclosure}
                invalidateKeys={["new-service-invoice-customer"]}
                autoNavigate={false}
            />

            <PageHeader enableBackButton isLoading={loading} title="Service Invoice" subtitle="Service Management"
                actions={pageActions} />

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
                        swrKey="new-service-invoice-customer"
                        onNewItemSelected={customerDisclosure.onOpen}
                        newItemText="New Customer"
                        swrConfig={{ revalidateIfStale: true }}
                        method={COMMON.SEARCH} methodBody={{
                            "doctype": "Customer",
                            "reference_doctype": "Sales Invoice",
                            "page_length": 10

                        }} />

                    <FormInput label="Customer Reference" formik={formik} name="custom_customer_reference" />
                    <FormDropDown isRequired options={series} label="Series" name="naming_series" formik={formik} />

                    <FormSearchableDropdown
                        label="Vehicle"
                        name="custom_vehicle"
                        formik={formik}
                        method={COMMON.SEARCH}
                        swrConfig={{ revalidateIfStale: true }}
                        onNewItemSelected={vehicleDisclosure.onOpen}
                        newItemText="New Vehicle"
                        methodBody={{
                            "doctype": "Vehicle",
                            "reference_doctype": "Sales Invoice",
                            "page_length": 3
                        }} swrKey="vehicle-search" />

                    <FormInput label="Current Odometer" formik={formik} name="custom_current_odometer" />
                    <FormInput label="Next Service at" formik={formik} name="custom_next_service_at" />
                    <FormCheckBox label="Include Payment (Cash)" formik={formik} name="custom_with_payment" />
                </Panel>

                <Panel disabled={loading} title={"Date & Time"}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormInput type="date" isDisabled={isEditablePostingDateAndTime} label="Posting Date" name="posting_date"
                            formik={formik} isRequired />
                        <FormInput type="time" isDisabled={isEditablePostingDateAndTime} label="Posting Time"
                            name="posting_time" formik={formik} isRequired />
                        <FormInput min={formik.values.posting_date} type="date" label="Payment Due Date" name="due_date" formik={formik} isRequired />
                        <div className="md:mt-5">
                            <FormCheckBox label="Edit posting Date and Time" name="set_posting_time" formik={formik} />
                        </div>
                    </div>

                </Panel>
            </div>

            <div className="mt-3">
                <NewItemListDataTable parentLoading={loading} parentFormik={formik} />
            </div>
        </>
    )
}

export default NewServiceInvoicePage

const series = [
    { value: 'ACC-SINV-.YYYY.-', label: 'ACC-SINV-.YYYY.-' },
    { value: 'ACC-SINV-RET-.YYYY.-', label: 'ACC-SINV-RET-.YYYY.-' }
]


