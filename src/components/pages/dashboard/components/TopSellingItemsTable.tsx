import { CustomTable } from '@/components/common/custom-table/CustomTable'
import { Panel } from '@/components/common/panel/Panel'
import { useCustomTable } from '@/components/hooks/useCustomTable'
import { DASHBOARD } from '@/consts/methods.consts'
import { DASHBOARD_TAGS } from '@/consts/tag.consts'
import { currencyFormatter } from '@/utils/utils'
import { ColumnDef } from '@tanstack/react-table'
import { useFrappeGetCall } from 'frappe-react-hooks'
import { get } from 'lodash'
import { useNavigate } from 'react-router-dom'

const TopSellingItemsTable = () => {
    const navigate = useNavigate()
    const { sortHandler, linkHandler } = useCustomTable()

    const { data: _data, isLoading } = useFrappeGetCall(
        DASHBOARD.TOP_SELLING_ITEMS,
        {},
        DASHBOARD_TAGS.TOP_SELLING_ITEMS,
        { revalidateIfStale: true }
    )

    const data = get(_data, 'message', []) || []

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID'
                })
            },
            cell(ctx) {
                if (ctx.getValue()) return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/item-master/${ctx.row.getValue("item_code")}`)
                })

                return (<p>N/A</p>)
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            }
        },
        {
            accessorKey: "quantity",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity'
                })
            }
        },
        {
            accessorKey: "sales_value",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Sales Value',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                return <div className='text-end'>
                    {currencyFormatter(value)}
                </div>
            }

        },

    ]

    return (
        <Panel title='Top Selling Items'>
            <CustomTable
                isLoading={isLoading}
                columns={columns}
                data={data} />
        </Panel>
    )
}

export default TopSellingItemsTable