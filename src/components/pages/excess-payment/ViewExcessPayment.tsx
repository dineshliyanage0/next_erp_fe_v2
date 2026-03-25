import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineSearchableSelectProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useObjChange } from "@/components/hooks/useObjChange"
import { htmlSanitizer } from "@/components/libs/libs"
import { EXCESS_PAYMENT } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts"
import { CUSTOMER_TAGS, EXCESS_PAYMENT_TAGS, PUMPER_TAGS } from "@/consts/tag.consts"
import { currencyFormatter, dateFormatter, getFormikUpdatedFields } from "@/utils/utils"
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import JournalEntriesListTable from "./componets/JournalEntriesListTable"

export const ViewExcessPayment = () => {
    const navigate = useNavigate()
    const { id } = useParams()
    const swrKey = `${EXCESS_PAYMENT_TAGS.VIEW}-${id}`

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(EXCESS_PAYMENT.GET,
        { id }, swrKey)

    const data = get(_data, 'message')
    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, EXCESS_PAYMENT_TAGS.LIST ,EXCESS_PAYMENT_TAGS.VIEW] })
    const { deleteDoc } = useFrappeDeleteDoc({ invalidateKeys: [swrKey, EXCESS_PAYMENT_TAGS.LIST,EXCESS_PAYMENT_TAGS.VIEW] })

    const isPageLoading = useIsLoading(isLoading, isValidating)

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            pumper: Yup.string().required("Pumper is required"),
            amount: Yup.string().required("Amount is required"),
            posting_date: Yup.string().required("Posting date is required")
        }),
        onSubmit: () => {
            if (id) {
                let changes = getFormikUpdatedFields(formik)
                toast.promise(updateDoc("Excess Payment", id, changes), {
                    loading: "Saving...",
                    error: (error: Er) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        return "Excess payment has been updated";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        },
    })


    const formik = formikX.formik
    const { isChanged, setInitialObj } = useObjChange(formik.values)
    const isEditable = get(data,'docstatus') == 0 ? true:false

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
            setInitialObj(data)
        }
    }, [data])


    const tupleCardConfig = {
        posting_date: {
            formikX,
            name: "amount",
            inputType: "number",
            editable:isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        pumper: {
            formikX,
            name: "pumper",
            swrKey: 'view-excess-payment-pumper-dd',
            swrConfig: { revalidateIfStale: true },
            resolvedValueKeyName: "pumper_name",
            method: EXCESS_PAYMENT.PUMPER_DD,
            methodBody:{},
            editable:isEditable,
            type: "searchable"
        } as EditableTupleCardLineSearchableSelectProps,
        amount: {
            formikX,
            name: "amount",
            inputType: "number",
            editable:isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        remarks: {
            formikX,
            name: "remarks",
            editable:isEditable,
            type: "textarea"
        } as EditableTupleCardLineTextProps

    }

    const onSubmitHandler = () => {
        if (id) {
            toast.promise(updateDoc("Excess Payment", id, { docstatus: 1 }), {
                loading: "Submitting...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([EXCESS_PAYMENT_TAGS.VIEW,EXCESS_PAYMENT_TAGS.LIST,PUMPER_TAGS.PUMPER,CUSTOMER_TAGS.VIEW])
                    return 'Excess payment has been submitted';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }
    const onCancelHandler = () => {
        if (id) {
            toast.promise(updateDoc("Excess Payment", id, {
                docstatus: 2
            }), {
                loading: "Canceling...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([EXCESS_PAYMENT_TAGS.VIEW,EXCESS_PAYMENT_TAGS.LIST,PUMPER_TAGS.PUMPER,CUSTOMER_TAGS.VIEW])
                    return 'Excess payment has been canceled';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Excess Payment", id), {
            loading: "Deleting...",
            error: (error: Er) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([EXCESS_PAYMENT_TAGS.VIEW,EXCESS_PAYMENT_TAGS.LIST])
                navigate(-1)
                return "Expense payment has been deleted";
            }
        });
    }

    const actionByStatus = {
        0: [
            {
                text: isChanged ? "Save" : "Submit",
                isDisabled: data?.docstatus,
                onClick: isChanged ? formik.submitForm : () =>
                    showConfirmationDialog({
                        title: "Submit Excess Payment",
                        description: "Are you sure, You want to submit the excess payment?",
                        onConfirm: onSubmitHandler
                    })
                ,
                buttonVariant: "default"
            },
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Excess Payment",
                        description: "Are you sure, You want to delete the excess payment?",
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
                            title: "Cancel Excess Payment",
                            description: "Are you sure, You want to cancel the excess payment?",
                            onConfirm: onCancelHandler
                        })
                    },
                    buttonVariant: "destructive"
                },

            ]
        ,
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete excess Payment",
                        description: "Are you sure, You want to delete the expense payment?",
                        onConfirm: onDeleteDoc
                    })
                },

                buttonVariant: "destructive",
            },
        ]
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(data, 'docstatus'), []),
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={isPageLoading} subtitle="Excess Payment" title={get(formik, "values.name")} actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Excess Payment Information">
                    <TupleCardLine editableConfig={tupleCardConfig.posting_date} title="Posting Date" value={get(formik, "values.posting_date", "N/A")} />
                    <TupleCardLine type="link" onLinkClick={()=>navigate(`/app/pumpers/${get(formik, "values.pumper")}`)} editableConfig={tupleCardConfig.pumper} title="Pumper" value={get(formik, "values.pumper_name", "N/A")} />
                    <TupleCardLine editableConfig={tupleCardConfig.amount} title="Amount" value={currencyFormatter(get(formik, "values.amount", "N/A"))} />
                    <TupleCardLine editableConfig={tupleCardConfig.remarks} title="Remarks" value={get(formik, "values.remarks", "N/A")} />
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

                <Panel title="Journal Entries">
                    <JournalEntriesListTable />
                </Panel>
        </>
    )
}

export default ViewExcessPayment

