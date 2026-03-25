import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { stringIsEmpty } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import React, { useEffect, useState } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { get } from "lodash";
interface IProps {
    data: any,
    loading: any
}

const ViewAccounttEntriesLines: React.FC<IProps> = ({ data, loading }) => {

    const { sortHandler, moneyHandler } = useCustomTable()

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
            accessorKey: "party_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party Type',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("party_type")
                return <div className="flex justify-start ">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "party",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("party")
                return <div className="flex justify-start ">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "debit_in_account_currency",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Debit',
                    align: 'end'
                })
            },
            cell(ctx) {

                return (
                    <div className="flex justify-end">
                        {moneyHandler({
                            context: ctx,
                            accessorKey: 'debit_in_account_currency',
                        })}
                    </div>
                );
            }
        },
        {
            accessorKey: "credit_in_account_currency",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Credit',
                    align: 'end'
                })
            },
            cell(ctx) {

                return (
                    <div className="flex justify-end">
                        {moneyHandler({
                            context: ctx,
                            accessorKey: 'credit_in_account_currency',
                        })}
                    </div>
                );
            }
        },
    ]

    return (
        <>
            <CustomTable
                disableExport
                summaryRow={<SummaryLine tableData={data} />}
                isLoading={loading}
                searchable={false}
                pagination={false}
                showColumnFilters={false}
                columns={columns}
                data={data}
            />

        </>
    )
}

const SummaryLine = ({ tableData = [] }: any) => {
    const [lineSummary, setLineSummary]: any = useState({ "total_debit": 0, "total_credit": 0 })

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        let totalDebit = 0;
        let totalCredit = 0;

        tableData.forEach((item: any) => {
            totalDebit += parseFloat(item.debit_in_account_currency || 0);
            totalCredit += parseFloat(item.credit_in_account_currency || 0);
        });

        const formattedTotalDebit = moneyFormatter(totalDebit);
        const formattedTotalCredit = moneyFormatter(totalCredit);

        setLineSummary({
            "total_debit": formattedTotalDebit,
            "total_credit": formattedTotalCredit
        })

    }, [JSON.stringify(tableData)])

    return (
        <TableRow>
            <TableCell colSpan={3} key={"total-label"}>
                <p className="font-bold">Total</p>
            </TableCell>
            <TableCell key={"total-debit"}>
                <div className="flex justify-end">
                    <p className="font-bold text-green-700">{get(lineSummary, 'total_debit', 0)}</p>
                </div>
            </TableCell>
            <TableCell key={"total-credit"}>
                <div className="flex justify-end">
                    <p className="font-bold text-green-700">{get(lineSummary, 'total_credit', 0)}</p>
                </div>
            </TableCell>
        </TableRow>
    )
}

export default ViewAccounttEntriesLines

