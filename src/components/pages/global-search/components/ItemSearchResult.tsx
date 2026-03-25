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

const ItemsSearchResult = () => {
    const { id } = useParams()
    const { sortHandler, linkHandler, badgeHandler } = useCustomTable()
    const navigate = useNavigate()
    const swrKey = GLOBAL_SEARCH_TAGS.ITEM_SEARCH_RESULT + id

    const { data, isLoading, mutate } = useFrappeGetCall(GLOBAL_SEARCH.GET_ITEM_SEARCH_RESULT, {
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
                    text: 'ID'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const id: string = ctx.row.getValue("name")
                        navigate(`/app/item-master/${id}`)
                    }
                })
            }
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Name'
                })
            }
        },
        {
            accessorKey: "item_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Group'
                })
            }
        },
        {
            accessorKey: "disabled",
            header(ctx) {
                return (
                    <div className="float-end">
                        {sortHandler({
                            context: ctx,
                            text: 'Disabled'
                        })}
                    </div>
                )
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {
                            badgeHandler({
                                context: ctx,
                                accessorKey: "disabled",
                                colorSchema: {
                                    1: "red",
                                    0: "green"
                                },
                                mapper: {
                                    1: "Yes",
                                    0: "No"
                                }
                            })
                        }
                    </div>
                )
            },
        }
    ]
    return (
        <>
            <div className="mt-3">
                <Panel title="Item List">
                    <CustomTable isLoading={isLoading} data={shiftList} columns={columns}
                        showColumnFilters={false}
                        pagination={false} />
                </Panel>
            </div>
        </>
    )
}

export default ItemsSearchResult