import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { PAYMENT_ENTRY_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { PAYMENT_ENTRY } from "@/consts/methods.consts.ts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    }
}

const PaymentEntryListDataTable = () => {
    const navigate = useNavigate();
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating } = useFrappeGetCall(
        PAYMENT_ENTRY.LIST, { filters: payload.args }, payload.swrKey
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
                        navigate(`/app/payment-entry/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "party",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Party',
                })
            },
        },
        // {
        //     accessorKey: "mode_of_payment",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Mode of Payment'
        //         })
        //     },
        //     cell(ctx) {
        //         return linkHandler({
        //             context: ctx,
        //             onClick: () => {
        //             }
        //         })
        //     }
        // },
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
            accessorKey: "payment_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payment Type',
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
            accessorKey: "mode_of_payment",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Mode of Payment',
                })
            }
        },
        {
            accessorKey: "paid_amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Paid Amount',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'paid_amount',
                    align: "end"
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
            label: "Party",
            fieldName: "party",
            filterCondition: ["party", "like"],
            element: <FormInput placeholder="Party" formik={formik} name="party" />
        },
        {
            label: "Mode of Payment",
            fieldName: "mode_of_payment",
            filterCondition: ["mode_of_payment", "="],
            element: <FormDropDown method={PAYMENT_ENTRY.GET_MODE_OF_PAYMENT} placeholder="Mode of Payment"
                formik={formik} name="mode_of_payment" />
        },
        {
            label: "Payment Type",
            fieldName: "payment_type",
            filterCondition: ["payment_type", "="],
            element: <FormDropDown options={paymentTypeFilterList} placeholder="Payment Type" formik={formik}
                name="payment_type" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["posting_date", ">="],
            element: <FormInput type="date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["posting_date", "<="],
            element: <FormInput type="date" formik={formik} name="to_date" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["docstatus", "="],
            element: <FormDropDown options={docStatusFilterList} placeholder="Doc Status" formik={formik}
                name="docstatus" />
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
                    swrKeyPrefix: PAYMENT_ENTRY_TAG.LIST,
                    setRequestData
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}

export default PaymentEntryListDataTable

const paymentTypeFilterList = [
    { label: "Receive", value: "Receive" },
    { label: "Pay", value: "Pay" },
    { label: "Internal Transfer", value: "Internal Transfer" }
]