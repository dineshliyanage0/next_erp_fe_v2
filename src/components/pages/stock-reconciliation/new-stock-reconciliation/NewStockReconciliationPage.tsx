import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import ItemListTable from "@/components/pages/stock-reconciliation/new-stock-reconciliation/components/ItemListTable.tsx";
import { STOCK_RECONCILIATION } from "@/consts/methods.consts";
import { STOCK_RECONCILIATION_TAG } from "@/consts/tag.consts";
import { customeJsonParser } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappeCreateDoc, useFrappePostCall } from "frappe-react-hooks";
import { get, isArray, size } from "lodash";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewStockReconciliationPage = () => {
    const navigate = useNavigate();

    const { call } = useFrappePostCall(STOCK_RECONCILIATION.GET_DIFFERENCE_ACCOUNT)
    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [STOCK_RECONCILIATION_TAG.LIST]
    });

    const formik = useFormik({
        initialValues: {
            "posting_date": new Date(),
            "posting_time": moment().format('HH:mm'),
        },
        validationSchema: Yup.object({
            posting_date: Yup.string().required("Posting Date is required"),
            posting_time: Yup.string().required("Posting Time is required"),
            purpose: Yup.string().required("Purpose is required").typeError('only numbers are allowed'),
        }),
        onSubmit: (values) => {
            if (!(isArray(get(values, 'items')) && size(get(values, 'items', [])) > 0)) {
                toast.warning('Please select at least one item')
                return
            }

            const modifiedValues: any = {
                ...values,
                due_date: moment(get(values, 'due_date')).format('YYYY-MM-DD'),
                posting_date: moment(get(values, 'posting_date')).format('YYYY-MM-DD'),
            }

            if (get(values, 'is_editable')) {
                modifiedValues["set_posting_time"] = 1
            }

            toast.promise(createDoc('Stock Reconciliation', modifiedValues), {
                loading: 'Saving...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return htmlSanitizer(message?.message || error.message || "An error occurred");
                },
                success(response) {
                    navigate(`/app/stock-reconciliation/${get(response, 'name')}`, { replace: true })
                    return "Stock Reconciliation has been created successfully.";
                },
                finally() {
                    return
                },
            });
        }
    });

    const selectedPurpose = get(formik.values, 'purpose')
    const isEditablePostdateAndTime = !get(formik.values, 'is_editable')

    useEffect(() => {
        if (selectedPurpose) call({
            "purpose": selectedPurpose,
        }).then((response: any) => {
            const expense_account = get(response, 'message', '')
            if (expense_account) formik.setFieldValue('expense_account', expense_account)
        })
    }, [selectedPurpose])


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
            <PageHeader enableBackButton isLoading={loading} title="Stock Reconciliation" subtitle="Stock"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <Panel disabled={loading} title={"Type of Stock"}>
                    <div className="grid grid-cols-2 gap-3">
                        <FormDropDown isRequired options={purposes} label="Purpose" formik={formik} name="purpose" />
                        <FormSearchableDropdown swrKey={get(formik.values, 'expense_account')} methodBody={{ default_account: get(formik.values, 'expense_account') }} method={STOCK_RECONCILIATION.GET_DIFFERENCE_ACCOUNTS} label="Difference Account" name="expense_account" formik={formik} />
                    </div>
                </Panel>

                <Panel disabled={loading} title={"Date & Time"}>
                    <div className="grid grid-cols-2 gap-3">
                        <FormDatePicker isRequired isDisabled={isEditablePostdateAndTime} label="Posting Date"
                            formik={formik} name="posting_date" />
                        <FormInput isRequired isDisabled={isEditablePostdateAndTime} type={'time'} label="Posting Time"
                            name="posting_time" formik={formik} />
                        <div className="md:mt-5">
                            <FormCheckBox formik={formik} name="is_editable" label="Edit Posting Date and Time" />
                        </div>
                    </div>
                </Panel>
            </div>

            <div className="mt-3">
                <ItemListTable parentFormik={formik} loading={loading} />
            </div>
        </>
    )
}

export default NewStockReconciliationPage

const purposes = [
    { "value": "Opening Stock", "label": "Opening Stock" },
    { "value": "Stock Reconciliation", "label": "Stock Reconciliation" }
]