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

const VehicleSearchResult = () => {
    const { id } = useParams()
    const { sortHandler, linkHandler } = useCustomTable()
    const navigate = useNavigate()
    const swrKey = GLOBAL_SEARCH_TAGS.VEHICLE_SEARCH_RESULT + id

    const { data, isLoading, mutate } = useFrappeGetCall(GLOBAL_SEARCH.GET_VEHICLE_SEARCH_RESULT, {
        id
    }, swrKey)

    useEffect(() => {
        if (id) {
            // setSwrKey(GLOBAL_SEARCH_TAGS.ORDER_SEARCH_RESULT+id)
            mutate().then()
        }
    }, [id]);

    const shiftList: Array<any> = _.get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Reg No',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const id: string = ctx.row.getValue("name")
                        navigate(`/app/vehicle/${id}`)
                    }
                })
            }
        },
        {
            accessorKey: "custom_type",
            header: "Type",
        },
        {
            accessorKey: "model",
            header: "Model",
        },
        {
            accessorKey: "make",
            header: "Manufacturer",
        },
        {
            accessorKey: "custom_ownership",
            header: "Owner",
            cell(ctx) {
                if (ctx.row.getValue("custom_ownership") === null) return "N/A";
                return linkHandler({
                    context: ctx,
                    accessorKey: "custom_ownership",
                    onClick: () => {
                        navigate(`/app/customer/${ctx.row.getValue("custom_ownership")}`)
                    }
                })
            }
        },
        {
            accessorKey: "last_odometer",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Odometer',
                    align: "end"
                })

            },
            cell(ctx) {
                return <div className="text-right">{ctx.row.getValue("last_odometer") + " km"}</div>
            }
        },

    ]

    return (
        <>
            <div className="mt-3">
                <Panel title="Vehicle List">
                    <CustomTable isLoading={isLoading} data={shiftList} columns={columns}
                        showColumnFilters={false}
                        pagination={false} />
                </Panel>
            </div>
        </>
    )
}

export default VehicleSearchResult