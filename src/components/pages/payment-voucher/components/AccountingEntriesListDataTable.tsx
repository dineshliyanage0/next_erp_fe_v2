import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { TableCell, TableRow } from "@/components/ui/table";
import { PAYMENT_VOUCHER_TAGS } from "@/consts/tag.consts.ts";
import { currencyFormatter, getNumber } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetDoc } from "frappe-react-hooks";
import { get } from "lodash";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const AccountingEntriesListDataTable = () => {
    const { id } = useParams()
    const swrKey = `${PAYMENT_VOUCHER_TAGS.VIEW}-${id}`

    const { headerHandler, moneyHandler, sortHandler } = useCustomTable()
    const [entries, setEntries] = useState<any>([])

    const { data, isLoading, isValidating }: any = useFrappeGetDoc("Payment Voucher", id, swrKey)

    useEffect(() => {
        setEntries(get(data, "lines", []))
    }, [data])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account',
                })
            },
        },
        {
            accessorKey: "1",
            header: "",
            cell(ctx) {
                return <div className="w-[500px]"></div>
            }
        },
        {
            accessorKey: "credit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Credit Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return (
                    <div className="text-end">
                        {currencyFormatter(ctx.getValue() as any)}
                    </div>
                )
            },
        },
        {
            accessorKey: "debit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Debit Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    accessorKey: "debit",
                    context: ctx,
                    align: "end"
                })
            },
        }
    ]

    const getTotal = (key: string) => {
        return entries.reduce((acc: number, curr: any) => {
            return acc + getNumber(curr[key])
        }, 0)
    }

    const summaryLine = (
        <TableRow>
            <TableCell colSpan={2} key={"12jnj"}>
                <p className="font-bold"> Total</p>
            </TableCell>
            <TableCell key={"323hgh"}>
                <p className="font-bold text-end">{currencyFormatter(getTotal("credit"))}</p>
            </TableCell>
            <TableCell key={"434323"}>
                <p className={`font-bold text-end`}>{currencyFormatter(getTotal("debit"))}</p>
            </TableCell>
        </TableRow>
    )

    return (
        <>
            <CustomTable
                isLoading={isLoading || isValidating}
                searchable={false}
                showColumnFilters={false}
                columns={columns}
                disableExport
                summaryRow={summaryLine}
                data={entries || []}
                pagination={false} />
        </>
    )
}

export default AccountingEntriesListDataTable