import { NumberCard } from "@/components/common/dashboard-elements/number-card/NumberCard";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { COMMON, COMPANY, GENERAL_POS } from "@/consts/methods.consts";
import { COMPANY_TAGS, SALES_INVOICE_TAG, SHIFT_TAG } from "@/consts/tag.consts";
import { COMPANY_SCOPE, currencyFormatter, getNumber } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { toast } from "sonner";
import * as Yup from "yup";
import { AddNewItem } from "./components/AddNewItem";
import { ItemList } from "./components/ItemList";
import moment from "moment";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const GeneralPosPage = () => {
    const navigate = useNavigate()
    const itemRef = useRef<any>(null)
    const paidAmountRef = useRef<any>(null)

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const { call, loading } = useFrappePostCall(GENERAL_POS.CREATE, {
        invalidateKeys: [
            SALES_INVOICE_TAG.LIST,
            SHIFT_TAG.CARDS_INVOICE_LIST,
            SHIFT_TAG.CASH_INVOICE_LIST,
            SHIFT_TAG.CREDIT_INVOICE_LIST,
            SHIFT_TAG.NUMBER_CARD_VALUES
        ]
    });

    const defaultCashCustomer = get(companySettings, "message.default_cash_customer", false) || false
    const isSSMS = get(companySettings, "message.company_scope") == COMPANY_SCOPE.SSMS

    const formik = useFormik({
        initialValues: {
        },
        validationSchema: Yup.object({
            customer: Yup.string().required("Customer is required"),
        }),
        onSubmit: (values) => {
            const items = get(values, "lines", []) || []
            const paidAmount = getNumber(get(values, "paid_amount"))
            const total = getNumber(get(values, "total.total"))

            const finalValues = {
                items,
                "customer": defaultCashCustomer,
                "custom_type": "Service",
                "posting_date": moment().format('YYYY-MM-DD'),
                "paid_amount": paidAmount > total ? total : paidAmount,
                "with_submit": get(values, "with_submit", false)
            };

            toast.promise(call(finalValues), {
                loading: 'Saving...',
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    formik.resetForm()
                    formik.setFieldValue("customer", "Cash Customer")

                    if (itemRef?.current) {
                        itemRef.current.reset()
                    }

                    if (isSSMS) {
                        navigate(`/app/service-invoice/${get(response, 'message')}`)
                    } else {
                        navigate(`/app/invoice/${get(response, 'message')}`)
                    }

                    return "Invoice has been created successfully.";
                }
            });
        }
    });

    useEffect(() => {
        if (defaultCashCustomer) {
            formik.setFieldValue("customer", defaultCashCustomer)
        }
    }, [defaultCashCustomer])

    const handleClick = () => {
        if (paidAmountRef?.current) {
            paidAmountRef.current.select();
        }
    };

    const pageActions: PageHeaderActions = [
        {
            text: "Save & Submit",
            onClick: () => {
                formik.setFieldValue("with_submit", true)
                formik.submitForm()
            },
            isLoading: loading,
            buttonVariant: 'default'
        },
        {
            text: "Save",
            onClick: () => {
                formik.setFieldValue("with_submit", false)
                formik.submitForm()
            },
            isLoading: loading,
            buttonVariant: 'default'
        },
        {
            text: "Cancel",
            isLoading: loading,
            onClick: formik.resetForm,
            buttonVariant: "destructive"
        }
    ]

    const paidAmount = getNumber(get(formik, "values.paid_amount", 0))
    const total = getNumber(get(formik, "values.total.total"))

    return (
        <div className="flex flex-col">
            <PageHeader enableBackButton isLoading={false} title="Sales Invoice" subtitle="Accounting"
                actions={pageActions} />

            <div className="flex flex-col gap-3">
                <div className="grid grid-cols-5 gap-3">
                    <Panel disabled={loading}>
                        <FormSearchableDropdown
                            isRequired
                            label="Customer"
                            name="customer"
                            formik={formik}
                            swrKey="sales-invoice-customer"
                            swrConfig={{ revalidateIfStale: true }}
                            method={COMMON.SEARCH}
                            methodBody={{
                                "doctype": "Customer",
                                "reference_doctype": "Sales Invoice",
                                "page_length": 10
                            }} />
                    </Panel>

                    <div></div>
                    <div></div>

                    <NumberCard valueClassName="text-green-600" label="Total" value={currencyFormatter(total)} />
                    <NumberCard containerClassName="!p-0 !m-0" label="Change" value={currencyFormatter((paidAmount - total))} />
                </div>

                <AddNewItem ref={itemRef} loading={loading} formik={formik} />

                <Panel classNames="grid grid-cols-5 gap-3 mt-3">
                    <FormInput ref={paidAmountRef} onClick={handleClick} disabled={loading} label="Paid Amount" name="paid_amount" formik={formik} />
                </Panel>

                <ItemList loading={loading} formik={formik} />
            </div>
        </div>
    )
}

export default GeneralPosPage