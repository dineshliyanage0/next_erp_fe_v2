import { ColumnDef } from "@tanstack/react-table";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { COMPANY, GLOBAL_SEARCH } from "@/consts/methods.consts.ts";
import _, { get } from "lodash";
import { COMPANY_TAGS, GLOBAL_SEARCH_TAGS } from "@/consts/tag.consts"
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts.ts";
import { COMPANY_SCOPE } from "@/utils/utils";

const SalesInvoicesSearchResult = () => {
    const { id } = useParams()
    const { moneyHandler, sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate()
    const swrKey = GLOBAL_SEARCH_TAGS.INV_SEARCH_RESULT + id

    const { data, isLoading, mutate } = useFrappeGetCall(GLOBAL_SEARCH.GET_INV_SEARCH_RESULT, {
        id
    }, swrKey)

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)

    useEffect(() => {
        if (id) {
            // setSwrKey(GLOBAL_SEARCH_TAGS.ORDER_SEARCH_RESULT+id)
            mutate().then()
        }
    }, [id]);

    const invoiceList = get(data, "message", []) || []
    const isSSMS = get(companySettings, "message.company_scope") == COMPANY_SCOPE.SSMS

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
                        navigate(`/app/invoice/${ctx.getValue()}`)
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
                    text: 'Customer Ref'
                })
            }
        },
        {
            accessorKey: "outstanding_amount",
            header(ctx) {
                return sortHandler({
                    align: "end",
                    context: ctx,
                    text: 'Outstanding'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'outstanding_amount'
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

    if (isSSMS) {
        return
    }

    return (
        <>
            <div className="mt-3">
                <Panel title="Sales Invoice List">
                    <CustomTable isLoading={isLoading} data={invoiceList} columns={columns}
                        showColumnFilters={false}
                        pagination={false} />
                </Panel>
            </div>
        </>
    )
}

export default SalesInvoicesSearchResult