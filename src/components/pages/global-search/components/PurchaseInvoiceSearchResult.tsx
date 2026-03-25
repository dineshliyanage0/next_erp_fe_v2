import { ColumnDef } from "@tanstack/react-table";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { GLOBAL_SEARCH } from "@/consts/methods.consts.ts";
import _ from "lodash";
import { GLOBAL_SEARCH_TAGS } from "@/consts/tag.consts"
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts.ts";

const PurchaseInvoiceSearchResult = () => {
    const { id } = useParams()
    const { moneyHandler, sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate()
    const swrKey = GLOBAL_SEARCH_TAGS.PURCHASE_INVOICE_SEARCH_RESULT + id

    const { data, isLoading, mutate } = useFrappeGetCall(GLOBAL_SEARCH.GET_PURCHASE_INVOICE_SEARCH_RESULT, {
        id
    }, swrKey)

    useEffect(() => {
        if (id) {
            // setSwrKey(GLOBAL_SEARCH_TAGS.ORDER_SEARCH_RESULT+id)
            mutate().then()
        }
    }, [id]);

    const purchaseInvoiceList: Array<any> = _.get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/purchase-invoice/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "supplier",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Supplier',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const cellValue = ctx.row.getValue('supplier')
                        navigate(`/app/supplier/${cellValue}`)
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header: "Doc Status",
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper,

                })
            }
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status',
                    align: "start"
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    accessorKey: "status",
                    colorSchema: docStatusColorSchemaV2
                })
            }
        },
        {
            accessorKey: "posting_date",
            header: "Date"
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
            <div className="mt-3">
                <Panel title="Purchase Invoice List">
                    <CustomTable isLoading={isLoading} data={purchaseInvoiceList} columns={columns}
                        showColumnFilters={false}
                        pagination={false} />
                </Panel>
            </div>
        </>
    )
}

export default PurchaseInvoiceSearchResult