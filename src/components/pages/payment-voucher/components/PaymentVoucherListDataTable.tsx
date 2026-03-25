import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { PAYMENT_VOUCHER } from "@/consts/methods.consts";
import { docStatusFilterList } from "@/consts/schema.consts";
import { PAYMENT_VOUCHER_TAGS } from "@/consts/tag.consts.ts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";
import { VOUCHER_TYPES } from "../NewPaymentVoucherPage";
import { currencyFormatter } from "@/utils/utils";

const initialArgs = {
    fields: ["*"],
    limit: 15,
    orderBy: {
        field: 'T0.name',
        order: 'desc',
    },
}

const PaymentVoucherListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const { sortHandler, badgeHandler, linkHandler, headerHandler } = useCustomTable()

    const { data, isLoading, isValidating } = useFrappeGetCall(PAYMENT_VOUCHER.LIST, { filters: payload.args }, payload.swrKey)

    const tableData = get(data, "message", []) || []
    const loading: boolean = useIsLoading(isLoading, isValidating)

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
                        const id: string = ctx.row.getValue("name")
                        navigate(id)
                    }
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
            },
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Status',
                })
            },
            cell: (ctx) => {
                return (
                    <div>
                        {badgeHandler({
                            context: ctx,
                            colorSchema: {
                                0: "yellow",
                                1: "green",
                                2: "red"
                            },
                            mapper: {
                                0: "Draft",
                                1: "Submitted",
                                2: "Cancelled"
                            },
                            accessorKey: "docstatus"
                        })}
                    </div>
                )
            }
        },
        {
            accessorKey: "voucher_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Voucher Type',
                })
            },
        },
        {
            accessorKey: "remarks",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Remarks',
                })
            },
            cell(ctx) {
                if (!ctx.getValue()) {
                    return "N/A"
                }

                return ctx.getValue()
            }
        },
        {
            accessorKey: "total_credit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return (
                    <div className="float-end">{currencyFormatter(ctx.getValue() as any)}</div>
                )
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
            filterCondition: ["T0.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Posting Date",
            fieldName: "posting_date",
            filterCondition: ["T0.posting_date", "="],
            element: <FormDatePicker placeHolder="Posting Date" formik={formik} name="posting_date" />
        },
        {
            label: "Status",
            fieldName: "docstatus",
            filterCondition: ["T0.docstatus", "="],
            element: <FormDropDown options={docStatusFilterList} placeholder="Status" formik={formik}
                name="docstatus" />
        },
        {
            label: "Voucher Type",
            fieldName: "voucher_type",
            filterCondition: ["T0.voucher_type", "="],
            element: <FormDropDown placeholder="Voucher Type" options={VOUCHER_TYPES} formik={formik} name="voucher_type" />
        },
        {
            label: "Accounts IN",
            fieldName: "account",
            filterCondition: ["T1.account", "="],
            element: <FormDropDown placeholder="Account" method={PAYMENT_VOUCHER.GET_ACCOUNT_LIST} formik={formik} name="account" />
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
                    swrKeyPrefix: PAYMENT_VOUCHER_TAGS.LIST,
                    setRequestData
                }}
                isLoading={loading}
                searchable={false}
                columns={columns}
                data={tableData} />
        </>
    )
}

export default PaymentVoucherListDataTable