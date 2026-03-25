import { CustomTable } from '@/components/common/custom-table/CustomTable'
import { Panel } from '@/components/common/panel/Panel'
import { useCustomTable } from '@/components/hooks/useCustomTable'
import { useSwrKey } from '@/components/hooks/useSwrKey'
import { REPORTS } from '@/consts/methods.consts'
import { docStatusColorSchema, docStatusMapper } from '@/consts/schema.consts'
import { REPORT_TAGS } from '@/consts/tag.consts'
import { ColumnDef } from '@tanstack/react-table'
import { useFrappeGetCall } from 'frappe-react-hooks'
import { get } from 'lodash'
import { useNavigate } from 'react-router-dom'

const StockEntrySummary = ({ date }: any) => {
    const { sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate();

    const swrKey = useSwrKey(REPORT_TAGS.GET_STOCK_SUMMARY_FOR_DSD, date)

    const { data, isLoading } = useFrappeGetCall(
        REPORTS.GET_STOCK_SUMMARY_FOR_DSD,
        { date: date }, 
        swrKey,
        { revalidateIfStale: true }
    )

    const tableData = get(data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(ctx.row.getValue("name"))
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc. Status',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema
                })
            },
        },
        {
            accessorKey: "stock_entry_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Stock Entry Type',
                })
            },
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return (
                    <div className="float-end">
                        {sortHandler({
                            context: ctx,
                            text: 'Posting Date'
                        })}
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {ctx.getValue() as string}
                    </div>
                )
            }
        }
    ]


    return (
        <>
            <Panel title='Stock Transfers for the day'>
                <CustomTable
                    disableExport
                    isLoading={isLoading}
                    columns={columns}
                    data={tableData} />
            </Panel>
        </>
    )
}

export default StockEntrySummary