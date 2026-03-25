import { CustomTable } from "@/components/common/custom-table/CustomTable"
import FormDatePicker from "@/components/common/form-components/FormDatePicker"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { useRequestData } from "@/components/hooks/useRequestData"
import { CustomTableFilterType } from "@/components/hooks/useTableFilters"
import { BOM_ITEMS_METHODS } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusMapper, workOrderStatusSchema } from "@/consts/schema.consts"
import { BOM_ITEMS_TAG } from "@/consts/tag.consts"
import { dateFormatter, timeFormatter } from "@/utils/utils"
import { ColumnDef } from "@tanstack/react-table"
import { useFormik } from "formik"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import moment from "moment"

const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'WO.creation',
        order: 'desc',
    }
}

const WorkOrdersTable = ({ id }: any) => {
    const { sortHandler, badgeHandler, numberHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const swrKey = BOM_ITEMS_TAG.WORK_ORDER + id

    const {
        data: _data,
        isLoading,
        isValidating
    } = useFrappeGetCall(BOM_ITEMS_METHODS.GET_WORK_ORDER_LIST, { filters: payload.args, id }, payload.swrKey)

    const data = get(_data, "message", {})


    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID'
                })
            }
        },
        {
            accessorKey: "creation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Created date'
                })
            },
            cell(ctx) {
                const value = moment(ctx.row.original?.creation).format("YYYY-MM-DD")
                return value
            }
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date'
                })
            },
            cell(ctx) {
                const value = moment(ctx.row.original?.posting_date).format("YYYY-MM-DD")
                return value
            }
        },
        {
            accessorKey: "posting_time",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Time'
                })
            },
            cell(ctx) {
                const value = timeFormatter(ctx.row.original?.posting_time)
                return value
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Status'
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
                    colorSchema: workOrderStatusSchema,
                })
            }
        },
        {
            accessorKey: "qty",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Quantity to Manufacture',
                    align: "end"
                })
            },
            cell(ctx) {
                return numberHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'qty'
                })
            }
        },
        // {
        //     accessorKey: "produced_qty",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Produced Qty',
        //             align: "end"
        //         })
        //     },
        //     cell(ctx) {
        //         return numberHandler({
        //             context: ctx,
        //             align: "end",
        //             accessorKey: 'produced_qty'
        //         })
        //     }
        // },
        // {
        //     accessorKey: "process_loss_qty",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Process Loss Qty ',
        //             align: "end"
        //         })
        //     },
        //     cell(ctx) {
        //         return numberHandler({
        //             context: ctx,
        //             align: "end",
        //             accessorKey: 'process_loss_qty'
        //         })
        //     }

        // },
        // {
        //     accessorKey: "stock_entry",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Stock Entry',
        //             align: "end"
        //         })
        //     },
        //     cell(ctx) {
        //         const value = get(ctx.row.original, 'stock_entry')
        //         if (value) {
        //             const link = linkHandler({
        //                 context: ctx,
        //                 align: "end",
        //                 onClick: () => navigate('app')
        //             })

        //             return (
        //                 <div className="w-[170px]">
        //                     {link}
        //                 </div>
        //             )
        //         }
        //         return (
        //             <div className=" flex justify-end">
        //                 N/A
        //             </div>
        //         )

        //     }

        // },
    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Date",
            fieldName: "creation",
            filterCondition: ["DATE(WO.creation)", "="],
            element: <FormDatePicker placeHolder="Created Date" formik={formik} name="creation" />
        }
    ]

    return (
        <CustomTable
            virtualized
            searchable={false}
            showColumnFilters={false}
            filterConfig={{
                initialArgs,
                filterFormik: formik,
                filters: tableFilters,
                swrKeyPrefix: swrKey,
                setRequestData
            }}
            isLoading={isLoading || isValidating}
            columns={columns}
            data={data || []} />

    )
}

export default WorkOrdersTable
