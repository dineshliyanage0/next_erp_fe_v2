import { useFormik } from "formik";
import * as Yup from "yup";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import SalesOrderLines from "@/components/pages/sales-order/components/SalesOrderLines.tsx";
import { SALES_ORDER } from "@/consts/methods.consts.ts";
import moment from "moment/moment";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import { SALES_ORDER_TAGS } from "@/consts/tag.consts.ts";
import { get } from "lodash";
import { toast } from "sonner";
import { customeJsonParser } from "@/utils/utils.ts";
import { useNavigate } from "react-router-dom";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";

const NewSalesOrderPage = () => {
    const navigate = useNavigate();

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [SALES_ORDER_TAGS.SALES_ORDER_LIST]
    });

    const formik = useFormik({
        initialValues: {
            naming_series: "SAL-ORD-.YYYY.-",
            customer: "",
            custom_customer_reference: "",
            transaction_date: moment().format('MM/DD/YYYY'),
            delivery_date: moment().format('MM/DD/YYYY'),
            custom_shift: "",
            remarks: "",
            items: []
        },
        validationSchema: Yup.object({
            customer: Yup.string().required("Customer is required"),
            delivery_date: Yup.string().required("Delivery date is required"),
            transaction_date: Yup.string().required("Order date is required"),
        }),
        onSubmit: (values) => {
            if (values.items.length === 0) {
                toast.warning('Please select at least one item')
                return
            }

            const modifiedValues = {
                ...values,
                order_type: "Sales",
                transaction_date: moment(get(values, 'transaction_date')).format('YYYY-MM-DD'),
                delivery_date: moment(get(values, 'delivery_date')).format('YYYY-MM-DD'),
                discount_amount: +(get(values, 'discount_amount') || 0),
            }

            toast.promise(createDoc('Sales Order', modifiedValues), {
                loading: 'Saving...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return message?.message || error.message || "An error occurred";
                },
                success(res: any) {
                    const docName = res?.name
                    const navigationPath = docName ? `/app/sales-order/${docName}` : "/app/sales-order"
                    navigate(navigationPath, { replace: true })
                    return "Sales order has been created successfully.";
                }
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
            onClick: formik.resetForm,
            buttonVariant: "destructive"
        }
    ]


    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Sales Order" subtitle="Accounting"
                actions={pageActions} />

            <div className="grid md:grid-cols-3 gap-3">
                <Panel disabled={loading} title={"Business Partner Information"}>
                    <div className="flex flex-col gap-3">
                        <FormSearchableDropdown
                            isRequired
                            label="Customer"
                            name="customer"
                            formik={formik}
                            swrKey="new-sales-order-customer"
                            swrConfig={{ revalidateIfStale: true }}
                            method={SALES_ORDER.GET_CUSTOMER_LIST_DD}
                            methodBody={{}}
                        />
                        <FormInput label="Customer Ref. No." name="custom_customer_reference" formik={formik} />
                    </div>
                </Panel>
                <div className="md:col-span-2">
                    <Panel disabled={loading} title={"Order Information"}>
                        <div className="grid grid-cols-2 gap-3">
                            <FormDatePicker label={"Order Date"} name={"transaction_date"} formik={formik} isRequired />
                            <FormDatePicker isRequired label={"Delivery Date"} name={"delivery_date"} formik={formik} />
                            <FormTextArea label="Remarks" name="custom_remarks" className="h-28" formik={formik} />
                        </div>
                    </Panel>
                </div>
            </div>

            <div className="mt-3">
                <SalesOrderLines parentFormik={formik} />
            </div>
        </>
    )
}

export default NewSalesOrderPage