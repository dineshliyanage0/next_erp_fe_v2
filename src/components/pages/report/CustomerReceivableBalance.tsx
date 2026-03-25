import { CustomTable } from "@/components/common/custom-table/CustomTable";
import PageHeader from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { REPORTS } from "@/consts/methods.consts";
import { REPORT_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const CustomerReceivableBalance = () => {
    const { sortHandler, linkHandler, moneyHandler } = useCustomTable()
    const navigate = useNavigate();

    const swrKey = useSwrKey(REPORT_TAGS.CUSTOMER_RECEIVABLE_BALANCE_REPORT)

    const { data, isLoading } = useFrappeGetCall(
        REPORTS.CUSTOMER_RECEIVABLE_REPORT,
        {},
        swrKey,
        { revalidateIfStale: true }
    )

    const tableData = get(data, 'message', [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "customer_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/customer/${ctx?.row?.original?.name}`)
                    }
                })
            }
        },
        {
            accessorKey: "unpaid_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Total Unpaid Balance',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'unpaid_amount',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "overdue_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Overdue Amount',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'overdue_amount',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "unallocated_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Total Unallocated Payments',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'unallocated_amount',
                    align: 'end',

                })
            }
        },
    ]

    return (
        <>
            <PageHeader
                title={"Customer Receivable Balance Report"}
                subtitle={"Sales Report"}
                enableBackButton
            />
            <Panel>
                <CustomTable
                    disableExport={false}
                    isLoading={isLoading}
                    columns={columns}
                    data={tableData} />
            </Panel>
        </>

    )
}

export default CustomerReceivableBalance