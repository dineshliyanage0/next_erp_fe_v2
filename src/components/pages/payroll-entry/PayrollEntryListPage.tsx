import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { SALARY_PAYROLL_ENTRY, SALARY_STRUCTURE } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper, yesNoOptionsV2 } from "@/consts/schema.consts";
import { SALARY_PAYROLL_ENTRY_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";

const initialArgs = {
    fields: ["*"],
    limit: 15,
    orderBy: {
        field: 'T0.creation',
        order: 'desc',
    },
    asDict: true,
}

const PayrollEntryListPage = () => {
    const navigate = useNavigate();
    const { linkHandler, sortHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating }: any = useFrappeGetCall(
        SALARY_PAYROLL_ENTRY.GET_LIST, { filters: payload.args }, payload.swrKey
    );

    const loading: boolean = isLoading || isValidating
    const tableData = get(data, "message", [])

    const pageActions: PageHeaderActions = [
        {
            text: "Add New Payroll Entry",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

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
        },
        {
            accessorKey: "payroll_frequency",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payroll Frequency',
                })
            },
        },
        {
            accessorKey: "start_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Start Date',
                })
            },
        },
        {
            accessorKey: "end_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'End Date',
                })
            },
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc. Status',
                    align: 'end'
                })
            },
            cell(ctx) {
                const cell = badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper,

                })
                return (
                    <div className=" float-end">
                        {cell}
                    </div>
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
            fieldName: "poasting_date",
            filterCondition: ["T0.poasting_date", "="],
            element: <FormDropDown options={payrollFrequencyOptions} placeholder="Posting Date" formik={formik} name="posting_date" />
        },
        {
            label: "Payroll Frequency",
            fieldName: "payroll_frequency",
            filterCondition: ["T0.payroll_frequency", "="],
            element: <FormDropDown options={payrollFrequencyOptions} placeholder="Payroll Frequency" formik={formik} name="payroll_frequency" />
        },
        {
            label: "Doc Status",
            fieldName: "docstatus",
            filterCondition: ["T0.docstatus", "="],
            element: <FormDropDown placeholder="Doc Status" formik={formik} name="docstatus"
                options={docStatusFilterList} />
        },
    ]

    return (
        <>
            <PageHeader title="Payroll Entry" subtitle="Salary Payout" actions={pageActions} />
            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: SALARY_PAYROLL_ENTRY_TAG.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={tableData} />
            </Panel>
        </>
    )
}

export default PayrollEntryListPage

const payrollFrequencyOptions = [
    {
        "label": "Monthly",
        "value": "Monthly"
    },
    {
        "label": "Fortnightly",
        "value": "Fortnightly"
    },
    {
        "label": "Bimonthly",
        "value": "Bimonthly"
    },
    {
        "label": "Weekly",
        "value": "Weekly"
    },
    {
        "label": "Daily",
        "value": "Daily"
    }
]