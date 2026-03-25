import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { CUSTOMER } from "@/consts/methods.consts.ts";
import { docStatusColorSchemaV2 } from "@/consts/schema.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import React from "react";
import { useNavigate } from "react-router-dom";

interface IProps {
    id: string | undefined
}

const SalesInvoicesListDataTable: React.FC<IProps> = ({id}) => {
    const navigate = useNavigate()
    const {sortHandler, linkHandler, badgeHandler, moneyHandler} = useCustomTable()

    const {data = [], isLoading} = useFrappeGetCall(CUSTOMER.GET_CUSTOMER_WISE_SO, {
        name: id,
    }, id ? "customer-wise-so" : null, {revalidateIfStale: true})

    const soList: Array<any> = _.get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'SO Number'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/sales-order/${ctx.row.getValue("name")}`)
                })
            }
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
            accessorKey: "grand_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Grand Total',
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
        }
    ]

    return (
        <>
            <CustomTable isLoading={isLoading} columns={columns} data={soList}/>
        </>
    )
}


export default SalesInvoicesListDataTable