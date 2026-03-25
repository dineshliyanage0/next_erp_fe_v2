import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { useNavigate } from "react-router-dom";
import { useFrappeGetCall, useFrappeGetDocList } from "frappe-react-hooks";
import { PURCHASE_ORDER_TAGS } from "@/consts/tag.consts.ts";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { get } from "lodash";
import { PURCHASE_ORDER } from "@/consts/methods.consts";
import { docStatusColorSchemaV2, docStatusFilterList } from "@/consts/schema.consts";
import { stringIsEmpty } from "@/utils/utils";

const initialArgs = {
    fields: ["name", "docstatus", "transaction_date", "grand_total", "per_billed", "per_received", "status", "custom_supplier_reference"],
    limit: 15,
    orderBy: {
        field: 'PO.creation',
        order: 'desc',
    },
}

const PurchaseOrderListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { linkHandler, sortHandler, badgeHandler, moneyHandler, cellHandler } = useCustomTable()
    const { data, isLoading, isValidating }: any = useFrappeGetCall(PURCHASE_ORDER.GET_LIST,
        { filters: payload.args }, payload.swrKey);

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
        {
            accessorKey: "custom_remarks",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Reference',
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                return <div className="flex justify-start">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "supplier",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Supplier',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const cellValue = ctx.row.getValue('supplier')
                        navigate(`/app/supplier/${cellValue}`)
                    }
                })
            }
        },
        {
            accessorKey: "status",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status',
                    align: "start"
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    accessorKey: "status",
                    colorSchema: docStatusColorSchemaV2
                })
            }
        },
        {
            accessorKey: "per_received",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Percent - % Received',
                })
            },
            cell(ctx) {
                return (
                    <div className="flex items-center gap-3">
                        <Progress className="w-[100px]" value={ctx.row.getValue("per_received")} />
                        <p>
                            {Math.round(ctx.row.getValue("per_received"))}%
                        </p>
                    </div>
                )
            }
        },
        {
            accessorKey: "per_billed",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Grand Total Percent - % Billed',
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
            accessorKey: "transaction_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Date',
                })
            },
        },
        {
            accessorKey: "grand_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Document Total',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'grand_total',
                    align: "end"
                })
            }
        },
    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null,
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["PO.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Supplier",
            fieldName: "supplier",
            filterCondition: ["PO.supplier", "like"],
            element: <FormInput placeholder="Supplier" formik={formik} name="supplier" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["PO.transaction_date", ">="],
            element: <FormDatePicker placeHolder="From Date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["PO.transaction_date", "<="],
            element: <FormDatePicker placeHolder="To Date" formik={formik} name="to_date" />
        },
        {
            label: "Status",
            fieldName: "status",
            filterCondition: ["PO.status", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="status"
                options={statusFilterList} />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["PO.docstatus", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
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
                    swrKeyPrefix: PURCHASE_ORDER_TAGS.LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}

const statusFilterList = [
    { label: "Draft", value: "Draft" },
    { label: "To Receive and Bill", value: "To Receive and Bill" },
    { label: "To Receive", value: "To Receive" },
    { label: "To Bill", value: "To Bill" },
    { label: "Completed", value: "Completed" },
    { label: "Cancelled", value: "Cancelled" },
    { label: "Overdue", value: "Overdue" },
    { label: "To Deliver", value: "To Deliver" },
    { label: "Closed", value: "Closed" },
]

export default PurchaseOrderListDataTable