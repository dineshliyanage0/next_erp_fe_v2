import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { htmlSanitizer } from "@/components/libs/libs";
import { COMMON, SALES_INVOICE } from "@/consts/methods.consts";
import { DELIVERY_NOTE_TAGS, SALES_INVOICE_TAG } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc, useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import CreateNewCustomerDialog from "../../customer/components/CreateNewCustomerDialog";
import ItemListDataTable from "./components/ItemListDataTable";

const NewDeliveryNotePage = () => {
    const navigate = useNavigate();
    const customerDisclosure = useDisclosure()

    const { createDoc, loading } = useFrappeCreateDoc({});

    const { data: pricingRuleEnabled } = useFrappeGetCall(SALES_INVOICE.ENABLE_PRICE_RULE)
    const isPricingRuleEnabled = get(pricingRuleEnabled, 'message', 0)

    const formik = useFormik({
        initialValues: {
            "posting_date": moment().format('YYYY-MM-DD'),
            "posting_time": moment().format('HH:mm'),
            "naming_series": "MAT-DN-.YYYY.-",
            "items": [],
        },
        validationSchema: Yup.object({
            customer: Yup.string().required("Customer is required"),
            posting_date: Yup.string().required("Posting Date is required"),
            posting_time: Yup.string().required("Posting Time is required"),
        }),
        onSubmit: (values) => {
            if (values.items.length === 0) {
                toast.warning('Please select at least one item')
                return
            }

            const modifiedValues = {
                ...values,
                discount_amount: +get(values, 'discount_amount', 0) || 0,
                posting_date: moment(get(values, 'posting_date')).format('YYYY-MM-DD')
            }

            const updatedItems = modifiedValues.items.map((item: any) => {
                const { price_list_rate, ...updatedValues } = item;
                return isPricingRuleEnabled ? updatedValues : item;
            });

            const finalValues = {
                ...modifiedValues,
                items: updatedItems
            };

            toast.promise(createDoc('Delivery Note', finalValues), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    navigate(`/app/delivery-note/${get(response, 'name')}`, { replace: true })
                    keyInvalidator([DELIVERY_NOTE_TAGS.LIST])
                    return "Delivery Note has been created successfully.";
                }
            });
        }
    });

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: () => {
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
            <PageHeader enableBackButton isLoading={loading} title="Delivery Note" subtitle="Accounting"
                actions={pageActions} />

            <CreateNewCustomerDialog
                disclosure={customerDisclosure}
                invalidateKeys={[SALES_INVOICE_TAG.CUSTOMER]}
                autoNavigate={false}
            />

            <div className="grid grid-cols-2 gap-3">
                <Panel disabled={loading} classNames="grid grid-cols-1 md:grid-cols-2 gap-3"
                    title={"Basic Information"}>
                    <FormSearchableDropdown
                        isRequired
                        label="Customer"
                        name="customer"
                        formik={formik}
                        onNewItemSelected={customerDisclosure.onOpen}
                        newItemText="New Customer"
                        swrKey="delivery-note-customer"
                        swrConfig={{ revalidateIfStale: true }}
                        method={COMMON.SEARCH} methodBody={{
                            "doctype": "Customer",
                            "reference_doctype": "Delivery Note",
                            "page_length": 10

                        }} />
                    <FormInput label="Customer Reference" formik={formik} name="custom_customer_reference" />
                    <FormTextArea label="Remarks" formik={formik} name="remarks" />

                </Panel>

                <Panel disabled={loading} classNames="grid grid-cols-1 md:grid-cols-2 gap-3" title={"Date & Time"}>
                    <FormInput type="date" isDisabled={isEditablePostingDateAndTime} label="Posting Date" name="posting_date"
                        formik={formik} isRequired />
                    <FormInput type="time" isDisabled={isEditablePostingDateAndTime} label="Posting Time"
                        name="posting_time" formik={formik} isRequired />
                    <div className="md:mt-5">
                        <FormCheckBox label="Edit posting Date and Time" name="set_posting_time" formik={formik} />
                    </div>
                </Panel>
            </div>

            <div className="mt-3">
                <ItemListDataTable parentLoading={loading} parentFormik={formik} />
            </div>
        </>
    )
}

export default NewDeliveryNotePage;