import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { ColumnDef } from "@tanstack/react-table";

interface LedgerTablePageProps {
    isPageLoading: boolean;
    ledgerData: any[];
}

const JournalEntriesListTable: React.FC<LedgerTablePageProps> = ({ isPageLoading, ledgerData }) => {
    const { sortHandler } = useCustomTable()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                    align: "start"
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                return (
                    <div className="w-[100px]">
                        {value}
                    </div>
                )
            }
        },
        {
            accessorKey: "account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account',
                    align: "start"
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                const formattedValue = value ? value.replace(/^'|'$/g, '') : '';
                return (
                    <div className="flex justify-start">
                        {formattedValue}
                    </div>
                )
            }
        },
        {
            accessorKey: "debit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Debit (LKR)',
                    align: "end"
                })
            },
            cell: (ctx) => {
                const value = ctx.getValue() as string
                return <div className="flex justify-end">
                    {value}
                </div>
            }
        },
        {
            accessorKey: "credit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Credit (LKR)',
                    align: "end"
                })
            },
            cell: (ctx) => {
                const value = ctx.getValue() as string
                return <div className="flex justify-end">
                    {value}
                </div>
            }
        },
        {
            accessorKey: "balance",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance (LKR)',
                    align: "end"
                })
            },
            cell: (ctx) => {
                const value = ctx.getValue() as string
                return <div className="flex justify-end">
                    {value}
                </div>
            }
        },
        {
            accessorKey: "voucher_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher Type',
                    align: "start"
                })
            },
        },
        {
            accessorKey: "voucher_subtype",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher Subtype',
                    align: "start"
                })
            },
        },
        {
            accessorKey: "voucher_no",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher Number',
                    align: "start"
                })
            },
        },
        {
            accessorKey: "against",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Against Account',
                    align: "start"
                })
            },
        },
        {
            accessorKey: "cost_center",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Cost Center',
                    align: "end"
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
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
                isLoading={isPageLoading}
                columns={columns}
                data={ledgerData || []} />
        </>
    )
}

export default JournalEntriesListTable