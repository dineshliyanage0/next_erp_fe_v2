import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { SALES_INVOICE_RETURN } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";
import { SALES_INVOICE_RETURN_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

const InvoiceReturnListDataTable = () => {
    const { sortHandler, badgeHandler, linkHandler, moneyHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(SALES_INVOICE_RETURN.LIST,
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
                        navigate(`/app/invoice-return/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "customer",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/customer/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc Status'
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
                    colorSchema: docStatusColorSchemaV2,
                })
            }
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date'
                })
            }
        },
        {
            accessorKey: "customer_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Ref'
                })
            }
        },
        {
            accessorKey: "return_against",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Return Against'
                })
            }
        },
        {
            accessorKey: "outstanding_amount",
            header(ctx) {
                return sortHandler({
                    align: "end",
                    context: ctx,
                    text: 'Outstanding'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    align: "end",
                    context: ctx,
                    accessorKey: 'outstanding_amount'
                })
            }
        },
        {
            accessorKey: "rounded_total",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Grand Total',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'rounded_total',
                    align: 'end'
                })
            }
        }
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
            label: "Customer",
            fieldName: "customer",
            filterCondition: ["customer", "like"],
            element: <FormInput placeholder="Customer" formik={formik} name="customer" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["TSI.posting_date", ">="],
            element: <FormInput type="date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["TSI.posting_date", "<="],
            element: <FormInput type="date" formik={formik} name="to_date" />
        },
        {
            label: "Return Against",
            fieldName: "return_against",
            filterCondition: ["TSI.return_against", "like"],
            element: <FormInput placeholder="Return Against" formik={formik} name="return_against" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
        {
            label: "Customer Ref",
            fieldName: "customer_ref",
            filterCondition: ["custom_customer_reference", "like"],
            element: <FormInput placeholder="Customer Ref" formik={formik} name="customer_ref" />
        },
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
                    swrKeyPrefix: SALES_INVOICE_RETURN_TAG.LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}


export default InvoiceReturnListDataTable

