import { CustomTable } from "@/components/common/custom-table/CustomTable"
import PageHeader from "@/components/common/page-header/PageHeader"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useIsLoading from "@/components/hooks/useIsLoading"
import { TableCell, TableRow } from "@/components/ui/table"
import { REPORTS } from "@/consts/methods.consts"
import { ACCOUNT_REPORT_TAGS } from "@/consts/tag.consts"
import { currencyFormatter, getNumber } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { Loader } from "lucide-react"

export const CurrentAssetsReportPage = () => {
    const { data, isLoading, isValidating } = useFrappeGetCall(REPORTS.CURRENT_ASSETS, {}, ACCOUNT_REPORT_TAGS.CURRENT_ASSETS, { revalidateIfStale: true })

    const accountData = get(data, 'message', []) || []
    const isPageLoading = useIsLoading(isLoading, isValidating)

    const accountMarkup = accountData.map((account: any, index: number) => <Account key={index} account={account} />)

    if (isPageLoading) {
        return (
            <>
                <PageHeader enableBackButton title={'Current Assets Report'} subtitle="Fuel Station Management" />

                <div className="h-[80vh] w-full flex justify-center items-center">
                    <Loader className="animate-spin duration-1000" />
                </div>
            </>
        )
    }

    return (
        <>
            <PageHeader enableBackButton title={'Current Assets Report'} subtitle="Fuel Station Management" />

            <div className="grid grid-cols-3 gap-3">
                {accountMarkup}
            </div>
        </>
    )
}


const Account = ({ account }: any) => {
    const { sortHandler } = useCustomTable()
    const tableData = get(account, 'child_accounts', []) || []

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "value",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account',
                    align: 'start'
                })
            }
        },
        {
            accessorKey: "balance",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance',
                    align: 'end'
                })
            },
            cell(ctx) {
                return (
                    <div className="font-semibold text-right">
                        {currencyFormatter(getNumber(ctx.getValue()))}
                    </div>
                )
            }
        }
    ]

    const summaryLine = (
        <TableRow className="bg-gray-100">
            <TableCell colSpan={1} key={"1"}>

            </TableCell>
            <TableCell key={"2"}>
                <p className="font-bold text-right text-green-900">{currencyFormatter(get(account, "balance", 0))}</p>
            </TableCell>
        </TableRow>
    )

    return (
        <div className="bg-white p-3 rounded-lg drop-shadow-sm border flex flex-col gap-0.5">
            <p className="font-bold">{account?.value}</p>
            <CustomTable summaryRow={summaryLine} searchable={false} showColumnFilters={false} columns={columns} data={tableData} />
        </div>
    )

}