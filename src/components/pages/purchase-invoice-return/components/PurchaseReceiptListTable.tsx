import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { PURCHASE_INVOICE } from "@/consts/methods.consts"
import { PURCHASE_INVOICE_TAGS } from "@/consts/tag.consts"
import { ColumnDef } from "@tanstack/react-table"
import { useFrappeGetCall } from "frappe-react-hooks"
import _ from "lodash"
import { useNavigate, useParams } from "react-router-dom"
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts.ts";

const PurchaseReceiptListTable = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const swrKey = PURCHASE_INVOICE_TAGS.PURCHASE_RECEIPTS_LIST + id

    const { sortHandler, moneyHandler, badgeHandler, linkHandler } = useCustomTable()

    const {
        data = [],
        isLoading
    } = useFrappeGetCall(PURCHASE_INVOICE.GET_PURCHASE_RECEIPTS_BY_PURCHASE_INVOICE, { id }, id ? swrKey : null)

    const purchaseReceiptList: Array<any> = _.get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Purchase Receipt'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    accessorKey: "name",
                    onClick: () => navigate(`/app/purchase-receipt/${ctx.row.getValue("name")}`)
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema,
                })
            },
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
            accessorKey: "grand_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Total',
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
        },
    ]

    return (
        <>
            <CustomTable isLoading={isLoading} columns={columns} data={purchaseReceiptList} />
        </>
    )
}

export default PurchaseReceiptListTable