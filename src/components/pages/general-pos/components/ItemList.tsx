import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { TableCell, TableRow } from "@/components/ui/table"
import { currencyFormatter, getNumber } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import clsx from "clsx"
import { cloneDeep, get } from "lodash"
import { useEffect } from "react"

type ItemListTypes = {
    formik: any,
    loading: boolean
}

export const ItemList = ({ formik, loading }: ItemListTypes) => {
    const { sortHandler, linkHandler, moneyHandler, actionHandler } = useCustomTable()

    const lines = get(formik, "values.lines", []) || []

    useEffect(() => {
        let totalBeforeDiscount = 0;
        let totalDiscount = 0;
        let total = 0;

        lines.forEach((line: any) => {
            const qty = getNumber(line.qty)
            const priceListRate = getNumber(line.price_list_rate)
            const discount = getNumber(line.discount)

            total += getNumber(line?.lineTotal)
            totalBeforeDiscount += getNumber((qty * priceListRate))
            totalDiscount += (discount * qty)
        })

        formik.setFieldValue("total", {
            totalBeforeDiscount,
            totalDiscount,
            total,
        })
        formik.setFieldValue("paid_amount", total)
    }, [JSON.stringify(lines)])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                    }
                })
            }
        },
        {
            accessorKey: "description",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Description'
                })
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity',
                })
            },
        },
        {
            accessorKey: "price_list_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'List Rate',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'price_list_rate',
                })
            }
        },
        {
            accessorKey: "discount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Discount',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'discount',
                })
            }
        },
        {
            accessorKey: "rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Applied Rate',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: "rate"
                })
            }
        },

        {
            accessorKey: "lineTotal",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Line Total',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'lineTotal',
                    align: 'end'
                })
            }
        },
        {
            accessorKey: "_",
            header() {
                return (
                    <div className="float-end">
                        Actions
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    let items = cloneDeep(lines)
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    formik.setFieldValue('lines', items)
                                }
                            },
                        ])}
                    </div>
                )
            }
        }
    ]

    const summaryLine = (
        <>
            <TableRow>
                <TableCell colSpan={6} key={"11"}>
                    <p className="font-bold"> Undiscounted Total</p>
                </TableCell>
                <TableCell key={"111"}>
                    <p className={`font-bold text-right`}>
                        {currencyFormatter(get(formik, "values.total.totalBeforeDiscount"))}
                    </p>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={6} key={"22"}>
                    <p className="font-bold"> Total Discount</p>
                </TableCell>

                <TableCell key={"222"} className="flex justify-end text-red-700 font-bold">
                    {currencyFormatter(get(formik, "values.total.totalDiscount"))}
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={6} key={"33"}>
                    <p className="font-bold">Total</p>
                </TableCell>

                <TableCell key={"3333"}>
                    <p className={`font-bold text-right text-green-700`}>
                        {currencyFormatter(get(formik, "values.total.total"))}
                    </p>
                </TableCell>
            </TableRow>
        </>
    )

    return (
        <div className={clsx("bg-white p-3 rounded-lg shadow-md", loading && 'pointer-events-none')}>
            <p className="font-semibold">Lines</p>
            <CustomTable
                disableExport
                summaryRow={summaryLine}
                pagination={false}
                showColumnFilters={false}
                searchable={false}
                columns={columns}
                data={lines || []} />
        </div>
    )
}