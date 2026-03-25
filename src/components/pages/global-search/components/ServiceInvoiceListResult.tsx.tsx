import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import {GLOBAL_SEARCH_TAGS } from "@/consts/tag.consts";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useNavigate, useParams } from "react-router-dom";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { GLOBAL_SEARCH } from "@/consts/methods.consts.ts";
import useIsLoading from "@/components/hooks/useIsLoading.tsx";
import { get } from "lodash";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect } from "react";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts.ts";

const ServiceInvoiceListSearchResult = () => {
    const { id } = useParams()
    const swrKey = GLOBAL_SEARCH_TAGS.SERVICE_INV_SEARCH_RESULT + id
    const navigate = useNavigate()
    const { linkHandler, badgeHandler, moneyHandler, sortHandler } = useCustomTable()

    const { data, isLoading, isValidating, mutate } = useFrappeGetCall(GLOBAL_SEARCH.GET_SERVICE_INV_SEARCH_RESULT, {
        id,
    }, swrKey)

    useEffect(() => {
        if (id) {
            // setSwrKey(GLOBAL_SEARCH_TAGS.ORDER_SEARCH_RESULT+id)
            mutate().then()
        }
    }, [id]);

    const isPageLoading = useIsLoading(isLoading, isValidating)
    const serviceInvoiceList = get(data, "message", []) || []
   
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
                        navigate(`/app/service-invoice/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "customer",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/customer/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status'
                })
            },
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
                    text: 'Status'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchemaV2,
                })
            }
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
            accessorKey: "customer_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Ref',
                })
            }
        },
        {
            accessorKey: "rounded_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Grand Total',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rounded_total',
                    align: 'end'
                })
            }
        }
    ]
    
    return (
        <>
            <div className="mt-3">
                <Panel title="Service Invoice List">
                    <CustomTable isLoading={isPageLoading} columns={columns} pagination={false} data={serviceInvoiceList} />
                </Panel>
            </div>
        </>
    )
}

export default ServiceInvoiceListSearchResult