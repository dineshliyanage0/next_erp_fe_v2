import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON, SHIFT } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper, paidUnpaidOptions } from "@/consts/schema.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get, size } from "lodash";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'si.creation',
        order: 'desc',
    },
}

const OtherSalesInvoicesListDataTable = ({ isLoading: isLoadingParent, setInvoiceTablePayload }: any) => {
    const { id }: any = useParams()
    const navigate = useNavigate();
    const { payload, setRequestData } = useRequestData();

    const { sortHandler, linkHandler, badgeHandler, moneyHandler, cellHandler } = useCustomTable()

    const swrKey = 'other-sales-invoices' + id

    const { data: _data, isLoading }: any = useFrappeGetCall(SHIFT.GET_OTHER_SALES_INVOICES,
        { filters: { ...payload.args }, id }, payload.swrKey, { revalidateIfStale: true });

    const data = get(_data, 'message', [])
    const showLoading = isLoading || isLoadingParent


    useEffect(() => {
        const countSwrkey = 'other-sales-invoices-count-' + JSON.stringify(get(payload, 'args', ''))
        setInvoiceTablePayload((state: any) => ({ ...state, other: { ...payload, swrKey: countSwrkey } }))
    }, [JSON.stringify(payload)])


    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'SI Number'
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/invoice/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "customer_name",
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
                    text: 'Doc. Status',
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper
                })
            },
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
                    colorSchema: docStatusColorSchemaV2
                })
            },
        },
        {
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                })
            }
        },
        {
            accessorKey: "due_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Due Date',
                })
            }
        },

        {
            accessorKey: "custom_customer_reference",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Customer Ref.',
                    align: 'start'
                })
            },
            cell(ctx) {
                if (!ctx.getValue()) {
                    return (
                        <div className="text-start">N/A</div>
                    )
                }

                return (
                    <div className="!max-w-[120px] break-words whitespace-pre-wrap">
                        {ctx.row.getValue("custom_customer_reference")}
                    </div>

                )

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
            filterCondition: ["si.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Customer",
            fieldName: "customer",
            filterCondition: ["si.customer", "like"],
            element: <FormSearchableDropdown
                swrKey="shift-other-invoice-customer"
                swrConfig={{ revalidateIfStale: true }}
                method={COMMON.SEARCH} methodBody={{
                    "doctype": "Customer",
                    "filter": { is_disabled: 0 },
                    "page_length": 10

                }}
                placeholder="Customer"
                formik={formik} name="customer" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["si.docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
        {
            label: "Status",
            fieldName: "status",
            filterCondition: ["si.status", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="status"
                options={paidUnpaidOptions} />
        },
        {
            label: "Customer Ref",
            fieldName: "custom_customer_reference",
            filterCondition: ["si.custom_customer_reference", "like"],
            element: <FormInput placeholder="Customer Ref" formik={formik} name="custom_customer_reference" />
        },
    ]

    return (
        <>
            <CustomTable
                summaryRow={<SummaryLine tableData={data} isEditable={false} />}
                filterConfig={{
                    initialArgs,
                    filterFormik: formik,
                    filters: tableFilters,
                    swrKeyPrefix: swrKey,
                    setRequestData
                }}
                isLoading={showLoading} pagination={false} columns={columns} data={data} />
        </>
    )
}

export default OtherSalesInvoicesListDataTable

const SummaryLine = ({ tableData = [] }: any) => {
    const [lineSummary, setLineSummary]: any = useState({ "total": 0, "outstanding_total": 0 })
    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    useEffect(() => {
        let roundedTotal = 0;
        let outstanding = 0

        tableData.forEach((item: any) => {
            roundedTotal += item.rounded_total
            outstanding += item.outstanding_amount
        });

        const amount = parseFloat(`${roundedTotal}`)
        const outstandingTotal = parseFloat(`${outstanding}`)

        const formattedTotal = moneyFormatter(amount)
        const formattedoutstandingTotal = moneyFormatter(outstandingTotal)

        setLineSummary({
            "total": formattedTotal,
            "outstanding_total": formattedoutstandingTotal
        })

    }, [JSON.stringify(tableData)])

    return (<TableRow>
        <TableCell colSpan={7} key={"12jnj"}>
            <p className="font-bold"> Total</p>
        </TableCell>
        <TableCell key={"323hgh"}>
            <p className="font-bold text-red-500 text-right">{get(lineSummary, 'outstanding_total', 0)}</p>
        </TableCell>
        <TableCell key={"434323"}>
            <p className={`font-bold text-green-700 text-right`}>{get(lineSummary, 'total', 0)}</p>
        </TableCell>
    </TableRow>)
}