import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall, useFrappeGetDocList } from "frappe-react-hooks";
import { PURCHASE_INVOICE_RETURN_TAGS, PURCHASE_INVOICE_TAGS } from "@/consts/tag.consts.ts";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";
import { PURCHASE_INVOICE, PURCHASE_INVOICE_RETURN } from "@/consts/methods.consts";
import { get } from "lodash";
import { stringIsEmpty } from "@/utils/utils";

const initialArgs = {
    fields: ["name", "docstatus", "posting_date", "grand_total", "status"],
    limit: 15,
    orderBy: {
        field: 'PI.creation',
        order: 'desc',
    },
}
const PurchaseInvoiceListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const swrKey = PURCHASE_INVOICE_RETURN_TAGS.LIST
    const { linkHandler, moneyHandler, sortHandler, badgeHandler, cellHandler } = useCustomTable()

    const { data, isLoading, isValidating }: any = useFrappeGetCall(PURCHASE_INVOICE_RETURN.GET_LIST,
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
            filterCondition: ["PI.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Supplier",
            fieldName: "supplier",
            filterCondition: ["PI.supplier", "like"],
            element: <FormInput placeholder="Supplier" formik={formik} name="supplier" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["PI.posting_date", ">="],
            element: <FormDatePicker placeHolder="From Date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["PI.posting_date", "<="],
            element: <FormDatePicker placeHolder="To Date" formik={formik} name="to_date" />
        },
        {
            label: "Status",
            fieldName: "status",
            filterCondition: ["PI.status", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="status"
                options={statusFilterList} />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["PI.docstatus", "="],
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
                    swrKeyPrefix: swrKey,
                    setRequestData
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}

const statusFilterList = [
    { label: "Unpaid", value: "Unpaid" },
    { label: "Paid", value: "Paid" },
    { label: "Cancelled", value: "Cancelled" },
]
export default PurchaseInvoiceListDataTable