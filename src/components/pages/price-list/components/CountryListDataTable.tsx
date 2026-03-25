import {useCustomTable} from "@/components/hooks/useCustomTable.tsx";
import {ColumnDef} from "@tanstack/react-table";
import {CustomTable} from "@/components/common/custom-table/CustomTable.tsx";
import React from "react";

interface IProps {
    data: Array<any>
}

const CountryListDataTable: React.FC<IProps> = ({data}) => {
    const {sortHandler} = useCustomTable()

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "idx",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'No'
                })
            }
        },
        {
            accessorKey: "country",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Country'
                })
            }
        }
    ]

    return (
        <>
            <CustomTable columns={columns} data={data}/>
        </>
    )
}

export default CountryListDataTable