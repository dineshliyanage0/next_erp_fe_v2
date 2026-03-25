import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { SALES_ORDER } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";
import { SALES_ORDER_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    fields: ["*"],
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
    asDict: true,
}

const SalesOrderListDataTable = () => {
    const navigate = useNavigate();
    const { linkHandler, moneyHandler, sortHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(
        SALES_ORDER.LIST, { filters: payload.args }, payload.swrKey
    );

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData = get(data, "message", [])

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
                        navigate(ctx.row.getValue("name"))
                    }
                })
            }
        },
        // {
        //     accessorKey: "status",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Status',
        //             align: "start"
        //         })
        //     },
        //     cell(ctx) {
        //         return badgeHandler({
        //             context: ctx,
        //             accessorKey: "status",
        //             colorSchema: statusColorSchemaMapper
        //         })
        //     }
        // },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc.Status',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    mapper: docStatusMapper,
                    colorSchema: docStatusColorSchema
                })
            },
        },
        {
            accessorKey: "delivery_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Delivery Date',
                })
            },
        },
        {
            accessorKey: "per_delivered",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Percent - % Delivered',
                })
            },
        },
        {
            accessorKey: "per_billed",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Percent - % Amount Billed',
                })
            },
            cell(ctx) {
                return (
                    <div className="flex items-center gap-3">
                        <Progress className="w-[100px]" value={ctx.row.getValue("per_billed")} />
                        <p>
                            {Math.round(ctx.row.getValue("per_billed"))}
                            %
                        </p>
                    </div>
                )
            }
        },
        {
            accessorKey: "total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'total',
                })
            }
        },
        {
            accessorKey: "grand_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: "end",
                    text: 'Grand Total',
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'grand_total',
                })
            }
        },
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
            label: "ID",
            fieldName: "name",
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown options={docStatusFilterList} placeholder="Doc Status" formik={formik}
                name="docstatus" />
        },
        // {
        //     label: "Status",
        //     fieldName: "status",
        //     filterCondition: ["status", "="],
        //     element: <FormDropDown options={orderStatusFilterList} placeholder="Status" formik={formik}
        //                            name="status"/>
        // },
        {
            label: "Transaction Date",
            fieldName: "delivery_date",
            filterCondition: ["delivery_date", "="],
            element: <FormDatePicker placeHolder="Date" formik={formik} name="delivery_date" />
        }
    ]

    return (
        <>
            <CustomTable
                containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                virtualized
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: SALES_ORDER_TAGS.SALES_ORDER_LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}



export default SalesOrderListDataTable