import { CellContext, ColumnDef } from "@tanstack/react-table";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { COMPANY, GLOBAL_SEARCH } from "@/consts/methods.consts.ts";
import _, { get } from "lodash";
import { COMPANY_TAGS, GLOBAL_SEARCH_TAGS } from "@/consts/tag.consts"
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts.ts";
import { COMPANY_SCOPE } from "@/utils/utils";

const ShiftSearchResult = () => {
    const { id } = useParams()
    const { cellHandler, sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate()
    const swrKey = GLOBAL_SEARCH_TAGS.SHIFT_SEARCH_RESULT + id

    const { data, isLoading, mutate } = useFrappeGetCall(GLOBAL_SEARCH.GET_SHIFT_SEARCH_RESULT, {
        id
    }, swrKey)

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)

    useEffect(() => {
        if (id) {
            // setSwrKey(GLOBAL_SEARCH_TAGS.ORDER_SEARCH_RESULT+id)
            mutate().then()
        }
    }, [id]);

    const shiftList: Array<any> = _.get(data, "message", [])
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
                        navigate(`/app/shift/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header: "Document Status",
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema
                })
            },
        },
        {
            accessorKey: "shift_period",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Period',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: "shift_period",
                    align: "start"
                })
            },
        },
        {
            accessorKey: "shift_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date',
                    align: 'end'
                })
            },
            cell: ({ row }: CellContext<any, any>) => <div
                className="lowercase text-end">{row.getValue("shift_date")}</div>,
        },
    ]

    if (isSSMS) {
        return
    }

    return (
        <>
            <div className="mt-3">
                <Panel title="Shift List">
                    <CustomTable isLoading={isLoading} data={shiftList} columns={columns}
                        showColumnFilters={false}
                        pagination={false} />
                </Panel>
            </div>
        </>
    )
}

export default ShiftSearchResult