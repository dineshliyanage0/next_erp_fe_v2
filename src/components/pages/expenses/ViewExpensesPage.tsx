import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineSearchableSelectProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useObjChange } from "@/components/hooks/useObjChange"
import { htmlSanitizer } from "@/components/libs/libs"
import { EXPENSES } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts"
import { CUSTOMER_TAGS, EXPENSES_TAGS, PUMPER_TAGS } from "@/consts/tag.consts"
import { currencyFormatter, dateFormatter, getFormikUpdatedFields, stringIsEmpty } from "@/utils/utils"
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"

export const ViewExpensesPage = () => {
    const navigate = useNavigate()
    const { id } = useParams()
    const swrKey = `${EXPENSES_TAGS.VIEW}-${id}`

    const { showConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(EXPENSES.GET,
        { id }, swrKey)

    const data = get(_data, 'message')
    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, EXPENSES_TAGS.LIST, EXPENSES_TAGS.VIEW] })
    const { deleteDoc } = useFrappeDeleteDoc({ invalidateKeys: [swrKey, EXPENSES_TAGS.LIST, EXPENSES_TAGS.VIEW] })

    const isPageLoading = useIsLoading(isLoading, isValidating)

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            from_account: Yup.string().required("From account is required"),
            to_account: Yup.string().required("To account is required"),
            amount: Yup.string().required("Amount is required"),
            purpose: Yup.string().required("Purpose is required"),
        }),
        onSubmit: () => {
            if (id) {
                let changes = getFormikUpdatedFields(formik)
                toast.promise(updateDoc("FMS Expense", id, changes), {
                    loading: "Saving...",
                    error: (error: Er) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        return "Expense has been updated";
                    }
                });
            } else {
                toast.error("The document id cannot be found")
            }
        },
    })


    const formik = formikX.formik
    const { isChanged, setInitialObj } = useObjChange(formik.values)
    const isEditable = get(data, 'docstatus') == 0 ? true : false

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
            setInitialObj(data)
        }
    }, [data])


    const tupleCardConfig = {
        from_account: {
            formikX,
            name: "from_account",
            swrConfig: { revalidateIfStale: true },
            swrKey: 'view-expenses-from-acc-dd',
            resolvedValueKeyName: 'from_account_resolved',
            method: EXPENSES.FROM_ACCOUNTS,
            editable: isEditable,
            type: "dropdown"
        } as EditableTupleCardLineDropdownProps,
        to_account: {
            formikX,
            name: "to_account",
            swrKey: 'view-expenses-to-acc-dd',
            swrConfig: { revalidateIfStale: true },
            resolvedValueKeyName: "to_account_resolved",
            method: EXPENSES.TO_ACCOUNTS,
            editable: isEditable,
            type: "searchable"
        } as EditableTupleCardLineSearchableSelectProps,
        amount: {
            formikX,
            name: "amount",
            inputType: "number",
            editable: isEditable,
            type: "input"
        } as EditableTupleCardLineTextProps,
        purpose: {
            formikX,
            name: "purpose",
            editable: isEditable,
            type: "textarea"
        } as EditableTupleCardLineTextProps

    }

    const onSubmitHandler = () => {
        if (id) {
            toast.promise(updateDoc("FMS Expense", id, { docstatus: 1 }), {
                loading: "Submitting...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([EXPENSES_TAGS.VIEW, PUMPER_TAGS.PUMPER, PUMPER_TAGS.PUMPER, CUSTOMER_TAGS.VIEW])
                    return 'Expense has been submitted';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }
    const onCancelHandler = () => {
        if (id) {
            toast.promise(updateDoc("FMS Expense", id, {
                docstatus: 2
            }), {
                loading: "Canceling...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([EXPENSES_TAGS.VIEW, PUMPER_TAGS.PUMPER, PUMPER_TAGS.PUMPER, CUSTOMER_TAGS.VIEW])
                    return 'Expense has been canceled';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("FMS Expense", id), {
            loading: "Deleting...",
            error: (error: Er) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([EXPENSES_TAGS.VIEW])
                navigate("/app/expenses")
                return "Expenses has been deleted";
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
                        title: "Submit Expense",
                        description: "Are you sure, You want to submit the expense?",
                        onConfirm: onSubmitHandler
                    })
                ,
                buttonVariant: "default"
            },
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Expense",
                        description: "Are you sure, You want to delete the expense?",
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
                            title: "Cancel Expense",
                            description: "Are you sure, You want to cancel the expense?",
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
                        title: "Delete Expense",
                        description: "Are you sure, You want to delete the expense?",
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

    const onRelatedJEClick = () => {
        navigate(`/app/journal-entry/${formik.values.related_journal_entry}`)
    }

    const onReversalJEClick = () => {
        navigate(`/app/journal-entry/${formik.values.reversal_journal_entry}`)
    }

    return (
        <>
            <PageHeader
                formik={formik}
                enableBackButton
                isLoading={isPageLoading}
                subtitle="Expense"
                title={get(formik, "values.name")}
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Expense Information">

                    <TupleCardLine
                        editableConfig={tupleCardConfig.from_account}
                        title="From Account"
                        value={get(formik, "values.from_account_resolved", "N/A")}
                    />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.to_account}
                        title="To Account"
                        value={get(formik, "values.to_account_resolved", "N/A")}
                    />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.amount}
                        title="Amount"
                        value={currencyFormatter(get(formik, "values.amount", "N/A"))}
                    />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.purpose}
                        title="Purpose"
                        value={get(formik, "values.purpose", "N/A")}
                    />

                    <TupleCardLine
                        title="Posting Date"
                        value={get(formik, "values.posting_date")}
                    />

                    <TupleCardLine
                        type="link"
                        onLinkClick={onRelatedJEClick}
                        title="Related G/L Entry"
                        value={stringIsEmpty(get(formik, "values.related_journal_entry"))}
                    />

                    <TupleCardLine
                        type="link"
                        onLinkClick={onReversalJEClick}
                        title="Reversal G/L Entry"
                        value={stringIsEmpty(get(formik, "values.reversal_journal_entry"))}
                    />
                </TupleCard>

                <TupleCard isLoading={isPageLoading} title="Document Information">
                    <TupleCardLine
                        type="badge"
                        colorSchema={docStatusColorSchema[data?.docstatus]}
                        title="Document Status"
                        value={docStatusMapper[data?.docstatus]}
                    />

                    <TupleCardLine
                        title="Created On"
                        value={dateFormatter(get(formik, "values.creation"))}
                    />

                    <TupleCardLine
                        title="Modified On"
                        value={dateFormatter(get(formik, "values.modified"))}
                    />

                    <TupleCardLine
                        title="Owner"
                        value={get(formik, "values.owner")}
                    />

                    <TupleCardLine
                        title="Modified By"
                        value={get(formik, "values.modified_by")}
                    />

                </TupleCard>
            </div>

            {/* <Panel title="Journal Entries">
                <JournalEntriesListTable />
            </Panel> */}
        </>
    )
}

export default ViewExpensesPage

