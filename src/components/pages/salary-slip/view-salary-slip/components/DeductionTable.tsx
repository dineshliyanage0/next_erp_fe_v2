import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { Panel } from "@/components/common/panel/Panel"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { ColumnDef } from "@tanstack/react-table"

const DeductionTable = ({ deductions }: any) => {

    const { cellHandler, sortHandler, moneyHandler } = useCustomTable()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "salary_component",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Component',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'salary_component'
                })
            }
        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'end',
                    text: 'Amount',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: 'end',
                    accessorKey: 'amount'
                })
            },
        },
    ]

    return (
        <>
            <Panel title="Deductions">
                <CustomTable disableExport searchable={false} pagination={false} isLoading={false} showColumnFilters={false}
                    columns={columns}
                    data={deductions} />
            </Panel>
        </>
    )


}

export default DeductionTable

