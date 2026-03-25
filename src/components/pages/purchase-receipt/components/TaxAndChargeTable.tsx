import { CustomTable } from "@/components/common/custom-table/CustomTable"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { ColumnDef } from "@tanstack/react-table"

const TaxAndChargeTable = ({data}:any)=>{
    const { sortHandler, moneyHandler, cellHandler } = useCustomTable()
    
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
            accessorKey: "description",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Name'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey:'description'
                })
            }
        },
        {
            accessorKey: "charge_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Charge Type'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey:'charge_type'
                })
            }
        },
        {
            accessorKey: "base_tax_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax Amount Before Discount Amount',
                    align:'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'base_tax_amount',
                    align: 'end' 
                })
            }
        },
        {
            accessorKey: "base_tax_amount_after_discount_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Tax Amount After Discount Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'base_tax_amount_after_discount_amount',
                    align: 'end' 
                })
            }
        },
        // {
        //     accessorKey: "total",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Total',
        //             align: 'end'
        //         })
        //     },
        //     cell(ctx) {
        //         return moneyHandler({
        //             context: ctx,
        //             accessorKey: 'total',
        //             align: 'end' 
        //         })
        //     }
        // },
       
    ]

    return (
        <>
            <CustomTable  searchable={false} showColumnFilters={false} pagination={false} columns={columns} data={data} />

        </>
    )
}

export default TaxAndChargeTable