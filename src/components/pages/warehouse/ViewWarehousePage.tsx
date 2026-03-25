import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import AvailableStockDataTable from "@/components/pages/warehouse/components/AvailableStockDataTable.tsx";
import { PUMP } from "@/consts/methods.consts";
import { PUMP_TAG, WAREHOUSE_TAG } from "@/consts/tag.consts";
import { customeJsonParser, dateFormatter } from "@/utils/utils";
import { useFrappeDeleteDoc, useFrappeGetDoc } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const ViewWarehousePage = () => {
    const { id } = useParams()
    const navigate = useNavigate();

    const { showConfirmationDialog } = useConfirmationDialog();

    const { data, isLoading } = useFrappeGetDoc(
        'Warehouse',
        id
    )
    const { deleteDoc, loading } = useFrappeDeleteDoc({
        invalidateKeys: [WAREHOUSE_TAG.WAREHOUSE_LIST, PUMP.GET_WAREHOUSE_LIST, PUMP_TAG.WHEREHOUSE_DD]
    });

    const deleteHandler = () => {
        toast.promise(deleteDoc('Warehouse', id), {
            loading: 'deleting...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage, '')
                return message?.message || error.message || "An error occurred";
            },
            success() {
                navigate("/app/warehouse")
                return "Warehouse has been deleted successfully.";
            },
            finally() {
            },
        });
    }

    const pageActions: PageHeaderActions = [
        {
            text: "Delete",
            isLoading: loading || isLoading,
            onClick: () => {
                showConfirmationDialog({
                    title: "Delete Warehouse",
                    description: "Are you sure you want to delete this warehouse?",
                    onConfirm: deleteHandler
                })
            },
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={isLoading || loading} title={id ? id : ''} subtitle="Warehouse"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={loading || isLoading} title="Warehouse Information">
                    <TupleCardLine title="Warehouse Name" value={get(data, 'warehouse_name')} />
                    <TupleCardLine title="Company" value={get(data, 'company')} />
                    <TupleCardLine title="Warehouse Type" value={get(data, 'warehouse_type', "N/A")} />
                    {get(data, 'warehouse_type') !== "Tank" ? (
                        <TupleCardLine title="Parent Warehouse" value={get(data, 'parent_warehouse')} />) : <></>}
                </TupleCard>

                <TupleCard isLoading={loading || isLoading} title="Document Information">
                    {/* <TupleCardLine type="badge" colorSchema={get(draftConfig.colors, get(data, 'docstatus'))}
                                   title="Document Status" value={get(draftConfig.value, get(data, 'docstatus'))}/> */}
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>
            </div>

            <Panel title="Available Stock">
                <AvailableStockDataTable />
            </Panel>
        </>
    )
}

export default ViewWarehousePage

// const draftConfig = {
//     "colors": {
//         0: "yellow",
//         1: "blue"
//     },
//     "value": {
//         0: "Draft",
//         1: "Submit"
//     }
// }

