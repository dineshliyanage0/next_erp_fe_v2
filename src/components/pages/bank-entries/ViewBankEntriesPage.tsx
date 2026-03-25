import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import TupleCard from "@/components/common/tuple-card/TupleCard"
import TupleCardLine, { EditableTupleCardLineDropdownProps, EditableTupleCardLineSearchableSelectProps, EditableTupleCardLineTextProps } from "@/components/common/tuple-card/TupleCardLine"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useFormikX } from "@/components/hooks/useFormikX"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useObjChange } from "@/components/hooks/useObjChange"
import { htmlSanitizer } from "@/components/libs/libs"
import { BANK_ENTRIES } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusMapper, yesNoOptions } from "@/consts/schema.consts"
import { BANK_ENTRIES_TAGS, EXPENSES_TAGS } from "@/consts/tag.consts"
import { currencyFormatter, dateFormatter, getFormikUpdatedFields, stringIsEmpty } from "@/utils/utils"
import { Error as Er } from "frappe-js-sdk/lib/frappe_app/types"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"

export const ViewBankEntriesPage = () => {
    const navigate = useNavigate()
    const { id } = useParams()
    const { showConfirmationDialog } = useConfirmationDialog()

    const swrKey = `${BANK_ENTRIES_TAGS.VIEW}-${id}`

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(BANK_ENTRIES.GET_BANK_ENTRY,
        { id }, swrKey)

    const data = get(_data, 'message')

    const { updateDoc } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, EXPENSES_TAGS.LIST] })
    const { deleteDoc } = useFrappeDeleteDoc({ invalidateKeys: [swrKey, EXPENSES_TAGS.LIST] })

    const isPageLoading = useIsLoading(isLoading, isValidating)

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            source_account: Yup.string().required("From account is required"),
            destination_account: Yup.string().required("To account is required"),
            amount: Yup.string().required("Amount is required"),
            remark: Yup.string().required("Remark is required"),
            use_posting_date_as_clearance_date: Yup.boolean(),
            clearance_date: Yup.string().when("use_posting_date_as_clearance_date", {
                is: false,
                then: (schema) => schema.required("Clearance Date is required"),
                otherwise: (schema) => schema.notRequired(),
            }),
        }),
        onSubmit: () => {
            if (id) {
                let changes = getFormikUpdatedFields(formik)

                toast.promise(updateDoc("Bank Entry", id, changes), {
                    loading: "Saving...",
                    error: (error: Er) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([BANK_ENTRIES_TAGS.LIST, BANK_ENTRIES_TAGS.JOURNAL_LIST, swrKey])
                        return "Bank Entry has been updated";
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

    const usePostingSateAsClearanceDate = get(formik.values, 'use_posting_date_as_clearance_date')

    useEffect(() => {
        if (!isEmpty(data)) {
            formik.setValues(data)
            setInitialObj(data)
        }
    }, [data])

    console.log(!usePostingSateAsClearanceDate,'usePostingSateAsClearanceDate')

    const tupleCardConfig = {
        use_posting_date_as_clearance_date: {
            formikX,
            name: "use_posting_date_as_clearance_date",
            resolvedValueKeyName: 'use_posting_date_as_clearance_date_title',
            options: yesNoOptions,
            editable: isEditable,
            type: "dropdown"
        } as EditableTupleCardLineDropdownProps,
        source_account: {
            formikX,
            name: "source_account",
            swrConfig: { revalidateIfStale: true },
            swrKey: BANK_ENTRIES_TAGS.VIEW_SOURCE_ACCOUNT_DD,
            resolvedValueKeyName: 'source_account_resolved',
            method: BANK_ENTRIES.GET_SOURCE_ACCOUNTS,
            editable: isEditable,
            type: "dropdown"
        } as EditableTupleCardLineDropdownProps,

        destination_account: {
            formikX,
            name: "destination_account",
            swrKey: BANK_ENTRIES_TAGS.VIEW_DESTINATION_ACCOUNT_DD,
            swrConfig: { revalidateIfStale: true },
            resolvedValueKeyName: "destination_account_resolved",
            method: BANK_ENTRIES.GET_DESTINATION_ACCOUNTS,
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

        clearance_date: {
            formikX,
            name: "clearance_date",
            inputType: "date",
            editable: isEditable,
            type: "input",

        } as EditableTupleCardLineTextProps,

        remark: {
            formikX,
            name: "remark",
            editable: isEditable,
            type: "textarea"
        } as EditableTupleCardLineTextProps

    }

    const onSubmitHandler = () => {
        if (id) {
            toast.promise(updateDoc("Bank Entry", id, { docstatus: 1 }), {
                loading: "Submitting...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey, BANK_ENTRIES_TAGS.LIST, BANK_ENTRIES_TAGS.JOURNAL_LIST])
                    return 'Bank entry has been submitted';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }
    const onCancelHandler = () => {
        if (id) {
            toast.promise(updateDoc("Bank Entry", id, {
                docstatus: 2
            }), {
                loading: "Canceling...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey, BANK_ENTRIES_TAGS.LIST, BANK_ENTRIES_TAGS.JOURNAL_LIST])
                    return 'Bank entry has been canceled';
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        toast.promise(deleteDoc("Bank Entry", id), {
            loading: "Deleting...",
            error: (error: Er) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey, BANK_ENTRIES_TAGS.LIST, BANK_ENTRIES_TAGS.JOURNAL_LIST])
                navigate("/app/bank-entries")
                return "Bank entry has been deleted";
            }
        });
    }

    const onSaveHandler = () => {
        showConfirmationDialog({
            title: "Save Bank Entry",
            description: "Are you sure, You want to save the bank entry?",
            onConfirm: formik.submitForm
        })
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Submit",
            isDisabled: data?.docstatus,
            onClick: isChanged ? onSaveHandler : () =>
                showConfirmationDialog({
                    title: "Submit Bank Entry",
                    description: "Are you sure, You want to submit the bank entry?",
                    onConfirm: onSubmitHandler
                })
            ,
            buttonVariant: "default",
            hide: !(!isChanged && data?.docstatus === 0)
        },
        {
            text: "Save",
            isDisabled: data?.docstatus,
            onClick: onSaveHandler,
            buttonVariant: "default",
            hide: !(isChanged && data?.docstatus === 0)

        },
        {
            text: "Cancel",
            onClick: () => {
                showConfirmationDialog({
                    title: "Cancel Bank Entry",
                    description: "Are you sure, You want to cancel the bank entry?",
                    onConfirm: onCancelHandler
                })
            },
            buttonVariant: "destructive",
            hide: !(data?.docstatus === 1)
        },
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
                subtitle="Bank Entry"
                title={get(formik, "values.name")}
                actions={pageActions}
            />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isPageLoading} title="Bank Entry Information">

                    <TupleCardLine
                        editableConfig={tupleCardConfig.source_account}
                        title="From Account"
                        value={get(formik, "values.source_account_resolved", "N/A")}
                    />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.destination_account}
                        title="To Account"
                        value={get(formik, "values.destination_account_resolved", "N/A")}
                    />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.amount}
                        title="Amount"
                        value={currencyFormatter(get(formik, "values.amount", "N/A"))}
                    />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.remark}
                        title="Remark"
                        value={get(formik, "values.remark", "N/A")}
                    />

                    <TupleCardLine
                        title="Posting Date"
                        value={get(formik, "values.posting_date")}
                    />
                    <TupleCardLine
                        title="Posting Time"
                        value={get(formik, "values.posting_time")}
                    />

                    <TupleCardLine
                        editableConfig={tupleCardConfig.use_posting_date_as_clearance_date}
                        title="Use Posting Date as Clearance Date"
                        value={get(formik, "values.use_posting_date_as_clearance_date_title")}
                    />

                    {!usePostingSateAsClearanceDate ? <TupleCardLine
                        editableConfig={tupleCardConfig.clearance_date}
                        title="Clearance Date"
                        value={get(formik, "values.clearance_date")}
                    /> : <></>}

                    <TupleCardLine
                        type="link"
                        onLinkClick={onRelatedJEClick}
                        title="Related G/L  Entry"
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

export default ViewBankEntriesPage

