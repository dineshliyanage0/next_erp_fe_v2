import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { CellContext, ColumnDef } from "@tanstack/react-table";
import StockMovementModal from "@/components/pages/item-master/components/StockMovementModal.tsx";
import { useFrappeGetCall } from "frappe-react-hooks";
import { ITEM_MASTER } from "@/consts/methods.consts.ts";
import React, { useRef } from "react";
import _ from "lodash";
import { useNavigate } from "react-router-dom";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts.ts";

interface IProps {
    id: string | undefined
}

const StockLevelsDataTable: React.FC<IProps> = ({ id }) => {
    const navigate = useNavigate()
    const swrKey = ITEM_MASTER_TAGS.STOCK_LEVEL_LIST + id
    const { moneyHandler, actionHandler, linkHandler, sortHandler } = useCustomTable()
    const modalRef = useRef<any>(null);

    const { data = [], isLoading } = useFrappeGetCall(ITEM_MASTER.GET_STOCK_LEVELS, {
        item_code: id,
        start: "0",
        sort_by: "projected_qty",
        sort_order: "asc"
    }, id ? swrKey : null, { revalidateIfStale: true })

    const stockLevels: Array<any> = _.get(data, "message", [])

    const TableActionMarkup = (ctx: CellContext<any, any>) => {

        return (
            <>
                <div className="flex justify-end">
                    {
                        actionHandler([
                            {
                                text: "Move",
                                className: "text-blue-500",
                                onClick: () => {
                                    if (modalRef && modalRef.current) {
                                        modalRef.current.formik.resetForm()
                                        modalRef.current.formik.setValues({
                                            source: ctx.row.getValue("warehouse"),
                                        })
                                        modalRef.current.disclosure.onOpen()
                                        modalRef.current.available_qty(ctx.row.getValue("actual_qty"))
                                    }
                                },
                            }
                        ])
                    }
                </div>
            </>
        )
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Warehouse'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    accessorKey: "warehouse",
                    onClick: () => navigate(`/app/warehouse/${ctx.row.getValue("warehouse")}`)
                })
            }
        },
        {
            accessorKey: "actual_qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Available Quantity'
                })
            },
        },
        {
            accessorKey: "valuation_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Valuation Rate',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'valuation_rate',
                    align: 'end'
                })
            }
        },
        // {
        //     accessorKey: "_",
        //     header: (_ctx) => {
        //         return (
        //             <div className="flex justify-end">
        //                 Actions
        //             </div>
        //         )
        //     },
        //     cell: TableActionMarkup
        // },
    ]

    return (
        <>
            <CustomTable isLoading={isLoading} columns={columns} data={stockLevels} />
            <StockMovementModal ref={modalRef} item_code={id} />
        </>
    )
}

export default StockLevelsDataTable