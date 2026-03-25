import {CustomTable} from "@/components/common/custom-table/CustomTable.tsx";
import {ColumnDef} from "@tanstack/react-table";
import {Panel, PanelActionType} from "@/components/common/panel/Panel.tsx";
import {useCustomTable} from "@/components/hooks/useCustomTable.tsx";

const CustomStockReconciliationItems = () => {
    const {cellHandler} = useCustomTable()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item",
            header: "Item Code"
        },
        {
            accessorKey: "warehouse",
            header: "Warehouse"
        },
        {
            accessorKey: "quantity",
            header: "Quantity"
        },
        {
            accessorKey: "valuation_rate",
            header: "Valuation Rate",
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'valuation_rate',
                    align: "end"
                })
            }
        }
    ]

    const panelActions: PanelActionType[] = [
        {
            text: "Add Line",
            onClick: () => {
            },
        },
    ]

    return (
        <>
            <Panel title="Custom Stock Reconciliation Items" actions={panelActions}>
                <CustomTable pagination={false} showColumnFilters={false} columns={columns} data={[]}/>
            </Panel>
        </>
    )
}

export default CustomStockReconciliationItems