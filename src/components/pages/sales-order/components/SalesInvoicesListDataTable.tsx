import {CustomTable} from "@/components/common/custom-table/CustomTable.tsx";
import {ColumnDef} from "@tanstack/react-table";
import {useCustomTable} from "@/components/hooks/useCustomTable.tsx";
import {useFrappeGetCall} from "frappe-react-hooks";
import {SALES_ORDER} from "@/consts/methods.consts.ts";
import React, {useEffect} from "react";
import _ from "lodash";
import {useNavigate} from "react-router-dom";
import {SALES_ORDER_TAGS} from "@/consts/tag.consts.ts";
import { docStatusColorSchemaV2 } from "@/consts/schema.consts";

interface IProps {
    id: string,
    getHasInvoice: Function
}

const SalesInvoicesListDataTable: React.FC<IProps> = ({id, getHasInvoice}) => {
    const navigate = useNavigate()
    const swrKey: string = SALES_ORDER_TAGS.SALES_INVOICE_LIST + id
    const {sortHandler, linkHandler, badgeHandler, moneyHandler} = useCustomTable()

    const {
        data,
        isLoading
    } = useFrappeGetCall(SALES_ORDER.GET_SALES_INVOICE_BY_SALES_ORDER, {sales_order_id: id}, id ? swrKey : null)

    const invoiceList: Array<any> = _.get(data, "message", [])

    useEffect(() => {
        if(invoiceList.length !== 0) {
            getHasInvoice(true)
        }
    }, [invoiceList])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'SI Number'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/invoice/${ctx.row.getValue("name")}`)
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
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date'
                })
            }
        },
        {
            accessorKey: "due_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Due Date',
                })
            }
        },
        {
            accessorKey: "total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Invoice Total',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'total',
                    align: "end"
                })
            }
        }
    ]


    return (
        <>
            <CustomTable searchable={false} showColumnFilters={false} isLoading={isLoading} columns={columns} data={invoiceList}/>
        </>
    )
}

export default SalesInvoicesListDataTable
