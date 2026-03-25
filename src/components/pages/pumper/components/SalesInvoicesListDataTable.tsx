import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { PUMPER } from "@/consts/methods.consts.ts";
import { docStatusColorSchemaV2, docStatusFilterList } from "@/consts/schema.consts";
import { PUMPER_TAGS } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import _ from "lodash";
import { useNavigate, useParams } from "react-router-dom";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'TSI.creation',
        order: 'desc',
    },
}

const SalesInvoicesListDataTable = () => {
    const navigate = useNavigate()
    const { payload, setRequestData } = useRequestData();
    const { id } = useParams()
    const swrKey = PUMPER_TAGS.SALES_INVOICE_LIST + id
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const { data, isLoading }: any = useFrappeGetCall(PUMPER.GET_PUMPER_WISE_SI_LIST,
        { filters: { ...payload.args }, id }, payload.swrKey);

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => navigate(`/app/invoice/${ctx.row.getValue("name")}`)
                })
            }
        },
        {
            accessorKey: "custom_shift",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Shift'
                })
            },
            cell(ctx) {
                if (ctx.getValue()) {
                    return linkHandler({
                        context: ctx,
                        onClick: () => navigate(`/app/shift/${ctx.row.getValue("custom_shift")}`)
                    })
                }
                return <p className="ps-1">N/A</p>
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
                    colorSchema: docStatusColorSchemaV2
                })
            },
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
            accessorKey: "custom_customer_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Ref.',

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
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
                    accessorKey: 'rounded_total'
                })
            }
        },
    ]

    const formik = useFormik({
        initialValues: {
        },
        onSubmit: () => {
        },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "ID",
            fieldName: "name",
            filterCondition: ["TSI.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        // {
        //     label: "Customer",
        //     fieldName: "customer",
        //     filterCondition: ["TSI.customer", "like"],
        //     element: <FormSearchableDropdown   
        //                 swrKey="pumper-view-customer"
        //                 swrConfig={{ revalidateIfStale: true }}
        //                 method={COMMON.SEARCH} methodBody={{
        //                     "doctype": "Customer",
        //                     "filter":{is_disabled:0},
        //                     "page_length": 10

        //                 }} 
        //     placeholder="Customer" 
        //     formik={formik} name="customer" />
        // },
        {
            label: "Posting Date",
            fieldName: "posting_date",
            filterCondition: ["TSI.posting_date", "="],
            element: <FormDatePicker placeHolder="Posting Date" formik={formik} name="posting_date" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["TSI.docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
        {
            label: "Customer Ref",
            fieldName: "custom_customer_reference",
            filterCondition: ["TSI.custom_customer_reference", "like"],
            element: <FormInput placeholder="Customer Ref" formik={formik} name="custom_customer_reference" />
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
                    swrKeyPrefix: swrKey,
                    setRequestData
                }}
                isLoading={isLoading} columns={columns} data={_.get(data, "message", [])} />
        </>
    )
}

export default SalesInvoicesListDataTable