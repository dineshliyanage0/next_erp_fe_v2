import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import { useNavigate } from "react-router-dom";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { ColumnDef } from "@tanstack/react-table";
import { useFrappeGetCall } from "frappe-react-hooks";
import { JOURNAL_ENTRY_TAGS } from "@/consts/tag.consts.ts";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { useFormik } from "formik";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts.ts";
import { JOURNAL_ENTRY_METHODS } from "@/consts/methods.consts";
import { get } from "lodash";
import { stringIsEmpty } from "@/utils/utils";
import { DropdownOption } from "@/components/common/form-components/types/forms.types";

const initialArgs = {
    fields: [],
    limit: 5000,
    orderBy: {
        field: 'JE.creation',
        order: 'desc',
    },
}

const JournalEntryListDataTable = () => {
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();
    const swrKey = JOURNAL_ENTRY_TAGS.LIST

    const { linkHandler, moneyHandler, sortHandler, badgeHandler, cellHandler } = useCustomTable()

    const { data, isLoading, isValidating }: any = useFrappeGetCall(JOURNAL_ENTRY_METHODS.GET_LIST,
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
            accessorKey: "posting_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Posting Date',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'posting_date'
                })
            }
        },
        {
            accessorKey: "voucher_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Entry Type',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    accessorKey: 'voucher_type'
                })
            }
        },
        {
            accessorKey: "cheque_no",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Reference Number',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("cheque_no")
                return <div className="flex justify-start ">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "cheque_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Reference Date',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("cheque_date")
                return <div className="flex justify-start ">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "user_remark",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'User Remark',
                })
            },
            cell(ctx) {
                const value: any = ctx.row.getValue("user_remark")
                return <div className="flex justify-start ">
                    {stringIsEmpty(value)}
                </div>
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
            accessorKey: "total_credit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Credit',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'total_credit',
                    align: "end"
                })
            }
        },
        {
            accessorKey: "total_debit",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Total Debit',
                    align: "end"
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'total_debit',
                    align: "end"
                })
            }
        }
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
            filterCondition: ["JE.name", "like"],
            element: <FormInput placeholder="ID" formik={formik} name="name" />
        },
        {
            label: "Entry Type",
            fieldName: "voucher_type",
            filterCondition: ["JE.voucher_type", "="],
            element: <FormDropDown placeholder="Entry Type" formik={formik} name="voucher_type"
                options={ENTRY_TYPE_OPTIONS} />
        },
        {
            label: "Reference Number",
            fieldName: "cheque_no",
            filterCondition: ["JE.cheque_no", "like"],
            element: <FormInput placeholder="Reference Number" formik={formik} name="cheque_no" />
        },
        {
            label: "Reference Date",
            fieldName: "cheque_date",
            filterCondition: ["JE.cheque_date", "="],
            element: <FormDatePicker placeHolder="Reference Date" formik={formik} name="cheque_date" />
        },
        {
            label: "User Remark",
            fieldName: "user_remark",
            filterCondition: ["JE.user_remark", "like"],
            element: <FormInput placeholder="User Remark" formik={formik} name="user_remark" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["JE.posting_date", ">="],
            element: <FormDatePicker placeHolder="From Date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["JE.posting_date", "<="],
            element: <FormDatePicker placeHolder="To Date" formik={formik} name="to_date" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["JE.docstatus", "="],
            element: <FormDropDown placeholder="Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
        {
            label: "Total Credit",
            fieldName: "total_credit",
            filterCondition: ["JE.total_credit", "like"],
            element: <FormInput type="number" placeholder="Total Credit" formik={formik} name="total_credit" />
        },
        {
            label: "Total Debit",
            fieldName: "total_debit",
            filterCondition: ["JE.total_debit", "like"],
            element: <FormInput type="number" placeholder="Total Debit" formik={formik} name="total_debit" />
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
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}

export default JournalEntryListDataTable

const ENTRY_TYPE_OPTIONS: DropdownOption[] = [
    { label: "Journal Entry", value: "Journal Entry" },
    { label: "Inter Company Journal Entry", value: "Inter Company Journal Entry" },
    { label: "Bank Entry", value: "Bank Entry" },
    { label: "Cash Entry", value: "Cash Entry" },
    { label: "Credit Card Entry", value: "Credit Card Entry" },
    { label: "Debit Note", value: "Debit Note" },
    { label: "Credit Note", value: "Credit Note" },
    { label: "Contra Entry", value: "Contra Entry" },
    { label: "Excise Entry", value: "Excise Entry" },
    { label: "Write Off Entry", value: "Write Off Entry" },
    { label: "Opening Entry", value: "Opening Entry" },
    { label: "Depreciation Entry", value: "Depreciation Entry" },
    { label: "Exchange Rate Revaluation", value: "Exchange Rate Revaluation" },
    { label: "Exchange Gain Or Loss", value: "Exchange Gain Or Loss" },
    { label: "Deferred Revenue", value: "Deferred Revenue" },
    { label: "Deferred Expense", value: "Deferred Expense" },
]
