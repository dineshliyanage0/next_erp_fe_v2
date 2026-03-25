import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import ItemsListDataTable from "@/components/pages/stock-transfer/components/ItemsListDataTable.tsx";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { STOCK_ENTRY_TAGS } from "@/consts/tag.consts.ts";
import { dateFormatter, timeFormatter } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetDoc, useFrappeUpdateDoc } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const ViewStockTransfer = () => {
    const { id }:any = useParams()
    const navigate = useNavigate()

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()

    const {
        data,
        isLoading
    } = useFrappeGetDoc("Stock Entry", id, id ? STOCK_ENTRY_TAGS.STOCK_ENTRY_DETAILS : null, { revalidateIfStale: true })
    const {
        updateDoc,
        loading
    } = useFrappeUpdateDoc({ invalidateKeys: [STOCK_ENTRY_TAGS.STOCK_ENTRY_DETAILS, STOCK_ENTRY_TAGS.STOCK_ENTRY_LIST] })
    const itemList: Array<any> = _.get(data, "items", [])
    const { deleteDoc } = useFrappeDeleteDoc({ invalidateKeys: [STOCK_ENTRY_TAGS.STOCK_ENTRY_LIST] })

    const onUpdateDoc = (value: 1 | 2, successMsg: string) => {
        if (id) {
            toast.promise(updateDoc("Stock Entry", id, { docstatus: value }), {
                loading: "Updating...",
                error: (error: Error) => {
                    return error._server_messages || "An error occurred";
                },
                success() {
                    return successMsg;
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        hideConfirmationDialog()
        toast.promise(deleteDoc("Stock Entry", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success() {
                keyInvalidator([id])
                navigate("/app/stock-transfer")
                return "Successfully deleted the stock entry";
            }
        });
    }

    const actionByStatus = {
        0: [
            {
                text: "Submit",
                isDisabled: data?.docstatus,
                onClick: () => showConfirmationDialog({
                    onConfirm: () => onUpdateDoc(1, "Document submitted successfully"),
                    description: "Are you sure, You want to submit this document?"
                }),
                buttonVariant: "default"
            },
            {
                text: "Delete",
                onClick: () => showConfirmationDialog({
                    onConfirm: () => onDeleteDoc(),
                    description: "Are you sure, You want to delete stock entry?"
                }),
                buttonVariant: "destructive"
            }
        ],
        1: [
            {
                text: "Cancel",
                onClick: () => showConfirmationDialog({
                    onConfirm: () => onUpdateDoc(2, "Document canceled successfully"),
                    description: `Are you sure!, Permanently cancel ${id}`
                }),
                buttonVariant: "destructive"
            },
        ],
        2: [
            {
                text: "Delete",
                onClick: () => showConfirmationDialog({
                    onConfirm: () => onDeleteDoc(),
                    description: "Are you sure, You want to delete stock entry?"
                }),
                buttonVariant: "destructive"
            }
        ]
    }

    const pageActions: PageHeaderActions = [

        ...get(actionByStatus, get(data, 'docstatus'), []),
    ]

    return (
        <>
            <PageHeader enableBackButton title={id ?? "___"} subtitle="Stock Transfer" actions={pageActions}
                isLoading={isLoading || loading} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard title="General Information" isLoading={isLoading || loading}>
                    <TupleCardLine title="ID" value={data?.name} />
                    <TupleCardLine title="Stock Entry Type" value={data?.stock_entry_type} />
                    <TupleCardLine title="Company" value={data?.company} />
                    <TupleCardLine title="Posting Date" value={data?.posting_date} />
                    <TupleCardLine title="Posting Time" value={timeFormatter(data?.posting_time)} />
                </TupleCard>

                <TupleCard title="Document Information" isLoading={isLoading || loading}>
                    <TupleCardLine type="badge" colorSchema={get(docStatusColorSchema,get(data,'docstatus'))}
                        title="Document Status" value={get(docStatusMapper,get(data,'docstatus'))} />
                    <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                    <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                    <TupleCardLine title="Owner" value={data?.owner} />
                    <TupleCardLine title="Modified By" value={data?.modified_by} />
                </TupleCard>
            </div>

            <Panel disabled={isLoading || loading} title="Items">
                <ItemsListDataTable data={itemList} isLoading={isLoading} />
            </Panel>
        </>
    )
}

export default ViewStockTransfer


