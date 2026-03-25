import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useIsLoading from "@/components/hooks/useIsLoading"
import { TableCell, TableRow } from "@/components/ui/table"
import { DASHBOARD } from "@/consts/methods.consts"
import { DASHBOARD_TAGS } from "@/consts/tag.consts"
import { currencyFormatter, getNumber } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { Loader } from "lucide-react"
import LedgerModal from "./LedgerModal"
import clsx from "clsx"
import useDisclosureState from "@/components/hooks/useDisclosureState"

export const AccountDetailsTable = () => {
    const { data, isLoading, isValidating } = useFrappeGetCall(DASHBOARD.GET_ACCOUNT_DETAILS, {}, DASHBOARD_TAGS.GET_ACCOUNT_DETAILS, { revalidateIfStale: true })
    const accountData = get(data, 'message', []) || []
    const isPageLoading = useIsLoading(isLoading, isValidating)

    const accountMarkup = accountData.map((account: any, index: number) => <Account key={index} account={account} />)

    if (isPageLoading) {
        return (
            <>
                <div className="h-[80vh] w-full flex justify-center items-center">
                    <Loader className="animate-spin duration-1000" />
                </div>
            </>
        )
    }

    return (
        <>
            <div className="grid grid-cols-3 gap-3">
                {accountMarkup}
            </div>
        </>
    )
}

const Account = ({ account }: any) => {
    const { sortHandler } = useCustomTable()
    const disclosure = useDisclosureState()
    const tableData = get(account, 'child_accounts', []) || []
    
    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "label",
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
                const row = ctx.row.original;
                const value = row?.value;

                return (
                    <div
                        className={clsx(
                            "font-semibold text-right",
                            "hover:text-orange-500 transition-colors cursor-pointer"
                        )}
                        onClick={() => {
                            if (value) {
                                disclosure.onOpen({ id: value, label: ctx.row.original?.label });
                            }
                        }}
                    >
                        {currencyFormatter(getNumber(ctx.getValue()))}
                    </div>
                );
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
            <LedgerModal
                disclosure={disclosure}
            />
            <p className="font-bold">{account?.label}</p>
            <CustomTable summaryRow={summaryLine} searchable={false} showColumnFilters={false} columns={columns} data={tableData} />
        </div>
    )
}