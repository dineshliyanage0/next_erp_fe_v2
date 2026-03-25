import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts.ts";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusMapper } from "@/consts/schema.consts.ts";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { PURCHASE_RECEIPT } from "@/consts/methods.consts";
import { get } from "lodash";
import { stringIsEmpty } from "@/utils/utils";

const initialArgs = {
    fields: ["name", "docstatus", "status", "posting_date", "grand_total"],
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

const PurchaseReceiptListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { linkHandler, moneyHandler, sortHandler, badgeHandler, cellHandler } = useCustomTable()
    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(PURCHASE_RECEIPT.GET_LIST,
        { filters: payload.args }, payload.swrKey);

    const data = get(_data, 'message', [])

    const loading: boolean = useIsLoading(isLoading, isValidating)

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
            accessorKey: "custom_customer_reference",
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
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status',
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
                    text: 'Status',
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
            accessorKey: "posting_date",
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
                    text: 'Grand Total',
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
        }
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
            filterCondition: ["name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Supplier",
            fieldName: "supplier",
            filterCondition: ["supplier", "like"],
            element: <FormInput placeholder="Supplier" formik={formik} name="supplier" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["posting_date", ">="],
            element: <FormDatePicker placeHolder="From Date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["posting_date", "<="],
            element: <FormDatePicker placeHolder="To Date" formik={formik} name="to_date" />
        },
        {
            label: "Status",
            fieldName: "status",
            filterCondition: ["status", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="status"
                options={statusFilterList} />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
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
                    swrKeyPrefix: PURCHASE_RECEIPT_TAGS.LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={data} />
        </>
    )
}

const statusFilterList = [
    { label: "Draft", value: "Draft" },
    { label: "To Bill", value: "To Bill" },
    { label: "Completed", value: "Completed" },
    { label: "Return Issued", value: "Return Issued" },
    { label: "Cancelled", value: "Cancelled" },
    { label: "Closed", value: "Closed" },
]

const docStatusFilterList = [
    { label: "Draft", value: 0 },
    { label: "Complete", value: 1 },
    { label: "Cancelled", value: 2 },
]

export default PurchaseReceiptListDataTable