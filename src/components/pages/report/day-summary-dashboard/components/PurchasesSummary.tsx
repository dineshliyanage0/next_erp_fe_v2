import { CustomTable } from '@/components/common/custom-table/CustomTable'
import { Panel } from '@/components/common/panel/Panel'
import { useCustomTable } from '@/components/hooks/useCustomTable'
import { useSwrKey } from '@/components/hooks/useSwrKey'
import { REPORTS } from '@/consts/methods.consts'
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from '@/consts/schema.consts'
import { REPORT_TAGS } from '@/consts/tag.consts'
import { ColumnDef } from '@tanstack/react-table'
import { useFrappeGetCall } from 'frappe-react-hooks'
import { get } from 'lodash'
import { useNavigate } from 'react-router-dom'
import { TableCell, TableRow } from '@/components/ui/table'

const PurchasesSummary = ({ date }: any) => {
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const swrKey = useSwrKey(REPORT_TAGS.GET_PURCHASES_SUMMARY_FOR_DSD, date)

    const { data, isLoading } = useFrappeGetCall(
        REPORTS.GET_PURCHASES_SUMMARY_FOR_DSD, 
        { date: date }, 
        swrKey,
        { revalidateIfStale: true }
    )

    const tableData = get(data, 'message.data', [])
    const totalOfPurchases = get(data, 'message.total_of_purchases', '')

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Purchase Receipt'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    accessorKey: "name",
                    onClick: () => navigate(`/app/purchase-receipt/${ctx.row.getValue("name")}`)
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema,
                })
            },
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchemaV2
                })
            },
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date'
                })
            }
        },
        {
            accessorKey: "grand_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Total',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'grand_total',
                    align: "end"
                })
            }
        },
    ]


    return (
        <>
            <Panel title='Purchases for the day'>
                <CustomTable
                    summaryRow={<SummaryLine data={totalOfPurchases} />}
                    disableExport
                    isLoading={isLoading}
                    selection={false}
                    columns={columns}
                    data={tableData} />
            </Panel>
        </>
    )
}

export default PurchasesSummary

const SummaryLine = ({ data }: any) => {

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    return (
        <>
            <TableRow>
                <TableCell colSpan={4} key={"12jnj"}>
                    <p className="font-bold"> Total</p>
                </TableCell>
                <TableCell key={"434323"}>
                    <p className={`font-bold text-right`}>
                        {moneyFormatter(data)}
                    </p>
                </TableCell>
            </TableRow>
        </>
    )
}