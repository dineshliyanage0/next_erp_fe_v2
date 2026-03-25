import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";

const ModeofPaymentAccountListDataTable = ({ accounts }: any) => {
    const { sortHandler } = useCustomTable()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "company",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Company',
                })
            },
        },
        {
            accessorKey: "default_account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Default Account',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("default_account")
                return (
                    <div className="flex justify-end">
                        {value}
                    </div>
                )
            }
        },
    ]

    return (
        <>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                virtualized
                columns={columns}
                searchable={false}
                showColumnFilters={false}
                data={accounts}
            />
        </>
    )
}

export default ModeofPaymentAccountListDataTable