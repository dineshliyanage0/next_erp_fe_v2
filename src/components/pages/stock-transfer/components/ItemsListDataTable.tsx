import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import React from "react";

interface IProps {
    data: Array<any>;
    isLoading: boolean;
}

const ItemsListDataTable: React.FC<IProps> = ({ data, isLoading }) => {
    const navigate = useNavigate();
    const { sortHandler, linkHandler, moneyHandler } = useCustomTable()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "idx",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'No'
                })
            },
        },
        {
            accessorKey: "item_code",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item Code'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/item-master/${ctx.row.getValue("item_code")}`)
                })
            }
        },
        {
            accessorKey: "s_warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Source Warehouse'
                })
            },
            cell(ctx) {
                if (ctx.getValue()) return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/warehouse/${ctx.row.getValue("s_warehouse")}`)
                })

                return (
                    <p>N/A</p>
                )
            }
        },
        {
            accessorKey: "t_warehouse",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Target Warehouse'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/warehouse/${ctx.row.getValue("t_warehouse")}`)
                })
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity'
                })
            },
        },
        {
            accessorKey: "basic_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Basic Rate'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'basic_rate'
                })
            }
        },
        {
            accessorKey: "basic_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Basic Amount',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'basic_amount',
                    align: "end"
                })
            }
        },
    ]

    return (
        <>
            <CustomTable columns={columns} data={data} isLoading={isLoading} />
        </>
    )
}

export default ItemsListDataTable