import {CustomTable} from "@/components/common/custom-table/CustomTable.tsx";
import {ColumnDef} from "@tanstack/react-table";
import {useCustomTable} from "@/components/hooks/useCustomTable.tsx";
import {useFrappeGetCall} from "frappe-react-hooks";
import {useNavigate, useParams} from "react-router-dom";
import {PUMPER} from "@/consts/methods.consts.ts";
import _ from "lodash";

const SalesInvoicesListDataTable = () => {
    const navigate = useNavigate()
    const {id} = useParams()
    const {sortHandler, linkHandler, badgeHandler, moneyHandler} = useCustomTable()

    const {data, isLoading} = useFrappeGetCall(PUMPER.GET_PUMPER_WISE_SO_LIST, {id})

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'SO Number',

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
                    colorSchema: statusColorSchemaMapper
                })
            },
        },
        {
            accessorKey: "transaction_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                })
            }
        },
        {
            accessorKey: "customer_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Ref.',

                })
            }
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
            <CustomTable isLoading={isLoading} columns={columns} data={_.get(data, "message", [])}/>
        </>
    )
}

const statusColorSchemaMapper = {
    "Draft": "yellow",
    "To Deliver and Bill": "gray",
    "To Bill": "blue",
    "To Deliver": "indigo",
    "Completed": "green",
    "Cancelled": "orange",
    "Closed": "red"
}
export default SalesInvoicesListDataTable