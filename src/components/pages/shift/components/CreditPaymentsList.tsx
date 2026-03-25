import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { TableCell, TableRow } from "@/components/ui/table";
import { COMMON, SHIFT } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusColorSchemaV2, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";
import { SHIFT_TAG } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'TSI.creation',
        order: 'desc',
    },
    asDict: true,
}

const CreditPaymentsList = () => {
    const { id } = useParams()
    const swrKey = SHIFT_TAG.CREDIT_INVOICE_LIST + id
    const navigate = useNavigate();
    const { sortHandler, badgeHandler, linkHandler, moneyHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const {
        data,
        isLoading,
        isValidating
    } = useFrappeGetCall(SHIFT.GET_CREDIT_INVOICE_LIST, { filters: payload.args, id }, payload.swrKey)

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData: Array<any> = _.get(data, "message", [])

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
                        navigate(`/app/invoice/${ctx.getValue()}`)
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
                    text: 'Customer Ref.',

                })
            },
            cell(ctx) {
                if (!ctx.getValue()) {
                    return (
                        <div className="text-start">N/A</div>
                    )
                }

                return <div className="!max-w-[120px] break-words whitespace-pre-wrap">
                    {ctx.row.getValue("customer_reference")}
                </div>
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
            element: <FormSearchableDropdown
                swrKey="shift-credit-invoice-view-customer"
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
            label: "Customer Ref",
            fieldName: "customer_reference",
            filterCondition: ["custom_customer_reference", "like"],
            element: <FormInput placeholder="Customer Ref" formik={formik} name="customer_reference" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
    ]

    return (
        <>
            <Panel title="Credit Invoices">
                <CustomTable
                    pagination={false}
                    summaryRow={<SummaryLine tableData={tableData} isEditable={false} />}
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: swrKey,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={tableData} />
            </Panel>
        </>
    )
}

export default CreditPaymentsList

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
        <TableCell colSpan={6} key={"12jnj"}>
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