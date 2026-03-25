import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useTupleCardDirtyDetector } from "@/components/hooks/useTupleCardDirtyDetector"
import { htmlSanitizer } from "@/components/libs/libs"
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts"
import { PAYMENT_VOUCHER_TAGS } from "@/consts/tag.consts"
import { dateFormatter, getFormikUpdatedFields, stringIsEmpty } from "@/utils/utils"
import { useLocalStorage } from "@uidotdev/usehooks"
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import AccountingEntriesListDataTable from "./components/AccountingEntriesListDataTable"

export const ViewPaymentVoucherPage = () => {
    const navigate = useNavigate()
    const { id } = useParams()
    const swrKey = `${PAYMENT_VOUCHER_TAGS.VIEW}-${id}`

    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')
    // const url = "http://127.0.0.1:8000"

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data, isLoading, isValidating }: any = useFrappeGetDoc("Payment Voucher", id, swrKey)

    const { updateDoc } = useFrappeUpdateDoc()
    const { deleteDoc } = useFrappeDeleteDoc()

    const isPageLoading = useIsLoading(isLoading, isValidating)

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            posting_date: Yup.string().required("Posting Date is required"),
            voucher_type: Yup.string().required("Voucher Type is required"),
            mode_of_payment: Yup.string().required("Mode of Payment is required"),
            remarks: Yup.string().required("Remarks is required"),
        }),
        onSubmit: () => {
            if (id) {
                let changes = getFormikUpdatedFields(formik)
                toast.promise(updateDoc("Payment Voucher", id, changes), {
                    loading: "Saving...",
                    error: (error: Er) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([swrKey, PAYMENT_VOUCHER_TAGS.LIST])
                        return "Payment Voucher has been updated";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        },
    })


    const formik = formikX.formik
    const isEditable = get(data, 'docstatus') == 0 ? true : false

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
        }
    }, [data])

    const tupleCardConfig = {
        posting_date: {
            formikX,
            name: "posting_date",
            inputType: "date",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        reference_date: {
            formikX,
            name: "reference_date",
            inputType: "date",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        reference_no: {
            formikX,
            name: "reference_no",
            inputType: "text",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        remarks: {
            formikX,
            name: "remarks",
            editable: isEditable,
            type: "textarea"
        } as EditableTupleCardLineTextProps
    }

    const onSubmitHandler = () => {
        if (id) {
            toast.promise(updateDoc("Payment Voucher", id, { docstatus: 1 }), {
                loading: "Submitting...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey, PAYMENT_VOUCHER_TAGS.LIST])
                    return 'Payment Voucher has been submitted';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }
    const onCancelHandler = () => {
        if (id) {
            toast.promise(updateDoc("Payment Voucher", id, {
                docstatus: 2
            }), {
                loading: "Canceling...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey, PAYMENT_VOUCHER_TAGS.LIST])
                    return 'Payment Voucher has been canceled';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Payment Voucher", id), {
            loading: "Deleting...",
            error: (error: Er) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey, PAYMENT_VOUCHER_TAGS.LIST])
                navigate(-1)
                return "Payment Voucher has been deleted";
            }
        });
    }

    const actionByStatus = {
        0: [
            {
                text: useTupleCardDirtyDetector(formik) ? "Save" : "Submit",
                isDisabled: data?.docstatus,
                onClick: useTupleCardDirtyDetector(formik) ? formik.submitForm : () =>
                    showConfirmationDialog({
                        title: "Submit Payment Voucher",
                        description: "Are you sure, You want to submit the payment voucher?",
                        onConfirm: onSubmitHandler
                    })
                ,
                buttonVariant: "default"
            },
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Payment Voucher",
                        description: "Are you sure, You want to delete the payment voucher?",
                        onConfirm: onDeleteDoc
                    })
                },

                buttonVariant: "destructive",
            },
        ],
        1:
            [
                {
                    text: "Cancel",
                    onClick: () => {
                        showConfirmationDialog({
                            title: "Cancel Payment Voucher",
                            description: "Are you sure, You want to cancel the payment voucher?",
                            onConfirm: onCancelHandler
                        })
                    },
                    buttonVariant: "destructive",
                    hide: data?.docstatus == 2
                },
                {
                    text: "Print",
                    onClick: () => {
                        if (window) {
                            window.open(`${url}/api/method/ro_dist.api.payment_voucher.print_payment_voucher?id=${id}`)
                        }
                    },
                    buttonVariant: "default"
                }

            ]
        ,
        2: [
            {
                text: "Cancel",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Cancel Payment Voucher",
                        description: "Are you sure, You want to cancel the payment voucher?",
                        onConfirm: onCancelHandler
                    })
                },
                buttonVariant: "destructive",
                hide: data?.docstatus == 2
            },

        ]
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(data, 'docstatus'), []),
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={isPageLoading} subtitle="Payment Voucher" title={get(formik, "values.name")} actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Payment Voucher Information">
                    <TupleCardLine editableConfig={tupleCardConfig.posting_date} title="Posting Date" value={get(formik, "values.posting_date", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.reference_date} title="Reference Date" value={get(formik, "values.reference_date", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.reference_no} title="Reference No" value={get(formik, "values.reference_no", "N/A")} />
                    <TupleCardLine title={"Voucher Type"} value={get(formik, "values.voucher_type")} />
                    <TupleCardLine title={"Mode of Payment"} value={get(formik, "values.mode_of_payment")} />
                    <TupleCardLine title={"Related Party"} value={stringIsEmpty(get(formik, "values.related_party"))} />
                    <TupleCardLine editableConfig={tupleCardConfig.remarks} title="Remarks" value={get(formik, "values.remarks", "N/A")} />
                    <TupleCardLine title="Charge Stamp Charges" value={get(formik, "values.charge_stamp_charges") ? 'Yes' : 'No'} />
                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">
                    <TupleCardLine type="badge" colorSchema={docStatusColorSchema[data?.docstatus]}
                        title="Document Status" value={docStatusMapper[data?.docstatus]} />
                    <TupleCardLine title="Created On" value={dateFormatter(get(formik, "values.creation"))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(formik, "values.modified"))} />
                    <TupleCardLine title="Owner" value={get(formik, "values.owner")} />
                    <TupleCardLine title="Modified By" value={get(formik, "values.modified_by")} />
                </TupleCard>
            </div>

            <Panel title="Accounting Entries">
                <AccountingEntriesListDataTable />
            </Panel>
        </>
    )
}

export default ViewPaymentVoucherPage

