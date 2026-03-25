import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import useIsLoading from "@/components/hooks/useIsLoading.ts";
import { useRequestData } from "@/components/hooks/useRequestData.tsx";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters.tsx";
import { ACCOUNT } from "@/consts/methods.consts.ts";
import { trueFalseTypoMapper, yesNoColorSchemaV2 } from "@/consts/schema.consts.ts";
import { ACCOUNTS_TAG } from "@/consts/tag.consts";
import { stringIsEmpty } from "@/utils/utils";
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

const AccountsListDataTable = () => {
    const { sortHandler, badgeHandler, linkHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const navigate = useNavigate();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(ACCOUNT.GET_ACCOUNT_LIST,
        { filters: payload.args }, payload.swrKey);

    const loading: boolean = useIsLoading(isLoading, isValidating)
    const tableData = get(data, "message", [])

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "account_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account Name',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/accounts/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "account_number",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account Number'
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
            accessorKey: "parent_account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Parent Account'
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
            accessorKey: "account_type",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Account Type'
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
            accessorKey: "tax_rate",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Rate (%)'
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue?.();
                return (
                    <div className="flex justify-start">
                        {value != null ? `${value}%` : 'N/A'}
                    </div>
                );
            }
        },
        {
            accessorKey: "account_currency",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Currency'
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
            accessorKey: "balance_must_be",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Balance Must be'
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
            accessorKey: "disabled",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Disable'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: yesNoColorSchemaV2,
                    mapper: trueFalseTypoMapper,

                })
            }
        },
        {
            accessorKey: "is_group",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Is Group',
                    align: "end"
                })
            },
            cell(ctx) {
                return <div className="flex justify-end">
                    {badgeHandler({
                        context: ctx,
                        colorSchema: yesNoColorSchemaV2,
                        mapper: trueFalseTypoMapper,
                    })}
                </div>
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
            label: "Account Name",
            fieldName: "account_name",
            filterCondition: ["A.account_name", "="],
            element: <FormInput placeholder="Account Name" formik={formik} name="account_name" />
        },
        {
            label: "Account Number",
            fieldName: "account_number",
            filterCondition: ["A.account_number", "="],
            element: <FormInput placeholder="Account Number" formik={formik} name="account_number" />
        },
        {
            label: "Parent Account",
            fieldName: "parent_account",
            filterCondition: ["A.parent_account", "="],
            element: <FormDropDown
                placeholder="Parent Account"
                formik={formik}
                name="parent_account"
                method={ACCOUNT.GET_PARENT_ACCOUNTS_LIST_DD}
                swrKey={ACCOUNTS_TAG.GET_PARENT_ACCOUNTS_DD}
            />
        },
        {
            label: "Account Type",
            fieldName: "account_type",
            filterCondition: ["A.account_type", "="],
            element: <FormDropDown
                placeholder="Account Type"
                formik={formik}
                name="account_type"
                options={accountTypes}
            />
        },
        {
            label: "Tax Rate",
            fieldName: "tax_rate",
            filterCondition: ["A.tax_rate", "="],
            element: <FormInput placeholder="Rate" formik={formik} name="tax_rate" />
        },
        {
            label: "Currency",
            fieldName: "account_currency",
            filterCondition: ["A.account_currency", "="],
            element: <FormDropDown
                placeholder="Currency"
                formik={formik}
                name="account_currency"
                method={ACCOUNT.GET_ACCOUNT_CURRENCIES}
            />
        },
        {
            label: "Balance Must be",
            fieldName: "balance_must_be",
            filterCondition: ["A.balance_must_be", "="],
            element: <FormDropDown
                placeholder="Balance Must be"
                formik={formik}
                name="balance_must_be"
                options={balanceOptions}
            />
        },
        {
            label: "Disable",
            fieldName: "disabled",
            filterCondition: ["A.disabled", "="],
            element: <FormDropDown
                placeholder="Disable"
                formik={formik}
                name="disabled"
                options={yesNoOptions}
            />
        },
        {
            label: "Is Group",
            fieldName: "is_group",
            filterCondition: ["A.is_group", "="],
            element: <FormDropDown
                placeholder="Is Group"
                formik={formik}
                name="is_group"
                options={yesNoOptions}
            />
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
                    swrKeyPrefix: ACCOUNTS_TAG.LIST,
                    setRequestData,
                    automaticFilterTriggers: false
                }} isLoading={loading} columns={columns} data={tableData} />
        </>
    )
}


export default AccountsListDataTable

const accountTypes = [
    { label: "Accumulated Depreciation", value: "Accumulated Depreciation" },
    { label: "Asset Received But Not Billed", value: "Asset Received But Not Billed" },
    { label: "Bank", value: "Bank" },
    { label: "Cash", value: "Cash" },
    { label: "Chargeable", value: "Chargeable" },
    { label: "Capital Work in Progress", value: "Capital Work in Progress" },
    { label: "Cost of Goods Sold", value: "Cost of Goods Sold" },
    { label: "Current Asset", value: "Current Asset" },
    { label: "Current Liability", value: "Current Liability" },
    { label: "Depreciation", value: "Depreciation" },
    { label: "Direct Expense", value: "Direct Expense" },
    { label: "Direct Income", value: "Direct Income" },
    { label: "Equity", value: "Equity" },
    { label: "Expense Account", value: "Expense Account" },
    { label: "Expenses Included In Asset Valuation", value: "Expenses Included In Asset Valuation" },
    { label: "Expenses Included In Valuation", value: "Expenses Included In Valuation" },
    { label: "Fixed Asset", value: "Fixed Asset" },
    { label: "Income Account", value: "Income Account" },
    { label: "Indirect Expense", value: "Indirect Expense" },
    { label: "Indirect Income", value: "Indirect Income" },
    { label: "Liability", value: "Liability" },
    { label: "Payable", value: "Payable" },
    { label: "Receivable", value: "Receivable" },
    { label: "Round Off", value: "Round Off" },
    { label: "Stock", value: "Stock" },
    { label: "Stock Adjustment", value: "Stock Adjustment" },
    { label: "Stock Received But Not Billed", value: "Stock Received But Not Billed" },
    { label: "Service Received But Not Billed", value: "Service Received But Not Billed" },
    { label: "Tax", value: "Tax" },
    { label: "Temporary", value: "Temporary" }
]

const balanceOptions = [
    { "label": "Debit", "value": "Debit" },
    { "label": "Credit", "value": "Credit" },
]

const yesNoOptions = [
    { "label": "Yes", "value": 1 },
    { "label": "No", "value": 0 },
]
