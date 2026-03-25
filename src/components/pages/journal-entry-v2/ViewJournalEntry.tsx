import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { docStatusColorSchema, docStatusMapper, yesNoColorSchema } from "@/consts/schema.consts.ts";
import { dateFormatter, stringIsEmpty } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import ViewAccounttEntriesLines from "./components/ViewAccounttEntriesLines";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { JOURNAL_ENTRY_TAGS } from "@/consts/tag.consts";

const ViewJournalEntry = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { showConfirmationDialog } = useConfirmationDialog()

    const swrKey = useSwrKey(JOURNAL_ENTRY_TAGS.VIEW, id)

    const {
        data: journalEntryData,
        isLoading
    } = useFrappeGetDoc("Journal Entry", id, id ? swrKey : null)

    const { updateDoc, loading } = useFrappeUpdateDoc({ invalidateKeys: [swrKey as any] })
    const { deleteDoc } = useFrappeDeleteDoc({ invalidateKeys: [swrKey as any] })

    const data = get(journalEntryData, 'message', {})

    const loadingState = isLoading || loading

    const formikX = useFormikX({
        initialValues: {
            due_date: "",
            items: []
        },
        onSubmit(values) {
            return values
        }
    })

    const formik = formikX.formik;
    const onUpdateDoc = async (value: any, successMsg: string) => {

        const valid = await formik.submitForm()

        if (!valid) return

        if (id) {
            toast.promise(updateDoc("Journal Entry", id, { ...value }), {
                loading: "Updating...",
                error: (error: Error) => {
                    if (error._server_messages) {
                        try {
                            const serverMessages = JSON.parse(error._server_messages);
                            if (Array.isArray(serverMessages) && serverMessages.length > 0) {
                                const firstMessage = JSON.parse(serverMessages[0]);
                                return htmlSanitizer(firstMessage?.message || "An error occurred");
                            } else if (typeof serverMessages === 'string') {
                                const parsedMessage = JSON.parse(serverMessages);
                                return htmlSanitizer(parsedMessage?.message || "An error occurred");
                            }
                        } catch (parseError) {
                            return "An error occurred ";
                        }
                    }
                    return "An error occurred";
                },
                success() {
                    return successMsg;
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onSubmitHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 1 }, "Journal entry submitted successfully"),
        description: "Are you sure, You want to submit this document?"
    })

    const onCancelHandler = () => showConfirmationDialog({
        onConfirm: () => onUpdateDoc({ docstatus: 2 }, "The journal entry has been canceled successfully"),
        description: `Are you sure, Permanently cancel ${id}`
    })

    const deleteHandler = () => {
        toast.promise(deleteDoc('Journal Entry', id,), {
            loading: 'Deleting...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([JOURNAL_ENTRY_TAGS.LIST])
                navigate("/app/journal-entries")
                return "Journal Entry has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const actionByStatus = {
        0: [
            {
                text: "Submit",
                isDisabled: data?.docstatus,
                onClick: () => onSubmitHandler(),
                buttonVariant: "default"
            },
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Journal Entry",
                        description: "Are you sure you want to delete this journal entry?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ],
        1: [
            {
                text: "Cancel",
                onClick: () => onCancelHandler(),
                buttonVariant: "destructive"
            },

        ],
        2: [
            {
                text: "Delete",
                onClick: () => {
                    showConfirmationDialog({
                        title: "Delete Journal Entry",
                        description: "Are you sure you want to delete this journal entry?",
                        onConfirm: deleteHandler
                    })
                },
                buttonVariant: "destructive"
            },
        ],
    }

    const pageActions: PageHeaderActions = [
        ...get(actionByStatus, get(journalEntryData, 'docstatus'), []),
    ]

    return (
        <>
            <PageHeader
                enableBackButton
                status={docStatusMapper[get(journalEntryData, 'docstatus')]}
                statusColorSchema={docStatusColorSchema[get(journalEntryData, 'docstatus')]}
                formik={formik}
                isLoading={isLoading}
                title={id ?? ""}
                subtitle="Accounting"
                actions={pageActions}
            />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading} title="Journal Entry Information">
                    <TupleCardLine
                        title="Entry Type"
                        value={stringIsEmpty(get(journalEntryData, 'voucher_type'))}
                    />

                    <TupleCardLine
                        title="Series"
                        value={stringIsEmpty(get(journalEntryData, 'naming_series'))}
                    />

                    <TupleCardLine
                        title="Posting Date"
                        value={stringIsEmpty(get(journalEntryData, 'posting_date'))}
                    />

                    <TupleCardLine
                        title="Mode of Payment"
                        value={stringIsEmpty(get(journalEntryData, 'mode_of_payment'))}
                    />

                    <TupleCardLine
                        type="badge"
                        colorSchema={yesNoColorSchema[journalEntryData?.is_opening]}
                        title="Is Opening" value={stringIsEmpty(get(journalEntryData, 'is_opening'))}
                    />

                </TupleCard>

                <div>
                    <TupleCard isLoading={loadingState} title="Reference and Bill Information">

                        <TupleCardLine
                            title="Reference Number"
                            value={stringIsEmpty(get(journalEntryData, 'cheque_no'))}
                        />

                        <TupleCardLine
                            title="Reference Date"
                            value={stringIsEmpty(get(journalEntryData, 'cheque_date'))}
                        />

                        <TupleCardLine
                            title="Bill No"
                            value={stringIsEmpty(get(journalEntryData, 'bill_no'))}
                        />

                        <TupleCardLine
                            title="Bill Date"
                            value={stringIsEmpty(get(journalEntryData, 'bill_date'))}
                        />

                        <TupleCardLine
                            title="Due Date"
                            value={stringIsEmpty(get(journalEntryData, 'due_date'))}
                        />

                        <TupleCardLine
                            title="User Remark"
                            value={stringIsEmpty(get(journalEntryData, 'user_remark'))}
                        />
                    </TupleCard>

                    <TupleCard isLoading={loadingState} title="Document Information">

                        <TupleCardLine
                            title="Created On"
                            value={dateFormatter(journalEntryData?.creation)}
                        />

                        <TupleCardLine
                            title="Modified On"
                            value={dateFormatter(journalEntryData?.modified)}
                        />

                        <TupleCardLine
                            title="Owner"
                            value={journalEntryData?.owner}
                        />

                        <TupleCardLine
                            title="Modified By"
                            value={journalEntryData?.modified_by}
                        />
                    </TupleCard>

                </div>
            </div>

            <Panel title="Accounting Entries">
                <ViewAccounttEntriesLines data={get(journalEntryData, 'accounts', [])} loading={isLoading} />
            </Panel>
        </>
    )
}

export default ViewJournalEntry