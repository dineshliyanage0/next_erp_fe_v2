import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import React from "react";
import { useFrappeGetCall } from "frappe-react-hooks";
import { COMPANY, CUSTOMER } from "@/consts/methods.consts.ts";
import _, { get } from "lodash";
import { useNavigate } from "react-router-dom";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper, invoiceStatusFilterList } from "@/consts/schema.consts";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { useFormik } from "formik";
import { useRequestData } from "@/components/hooks/useRequestData";
import { COMPANY_TAGS, CUSTOMER_TAGS } from "@/consts/tag.consts";
import { COMPANY_SCOPE } from "@/utils/utils";

interface IProps {
    id: string | undefined
}

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'TSI.creation',
        order: 'desc',
    },
}

const SalesInvoicesListDataTable: React.FC<IProps> = ({ id }) => {
    const navigate = useNavigate()
    const { sortHandler, linkHandler, badgeHandler, moneyHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const swrKey: any = id ? CUSTOMER_TAGS.GET_CUSTOMER_WISE_SI + id : null

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const isSSMS = get(companySettings, "message.company_scope") == COMPANY_SCOPE.SSMS

    const { data, isLoading, isValidating }: any = useFrappeGetCall(CUSTOMER.GET_CUSTOMER_WISE_SI,
        { filters: { ...payload.args }, name: id }, payload.swrKey, { revalidateIfStale: true });

    const siList: Array<any> = _.get(data, "message", [])
    const loading = isLoading || isValidating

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
                    onClick: () => {
                        if (isSSMS) {
                            navigate(`/app/service-invoice/${ctx.row.getValue("name")}`)
                        } else {
                            navigate(`/app/invoice/${ctx.row.getValue("name")}`)
                        }
                    }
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
                    text: 'Customer Ref.',

                })
            }
        },
        {
            accessorKey: "outstanding_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Outstanding Total',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    align: "end",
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
            label: "Status",
            fieldName: "status",
            filterCondition: ["TSI.status", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="status"
                options={invoiceStatusFilterList} />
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
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: swrKey,
                    setRequestData
                }} isLoading={loading} columns={columns} data={siList} />
        </>
    )
}

export default SalesInvoicesListDataTable