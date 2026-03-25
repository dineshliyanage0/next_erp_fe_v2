import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useIsLoading from "@/components/hooks/useIsLoading";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { COMMON_METHODS, SALARY_SLIP } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts";
import { SALARY_SLIP_TAG } from "@/consts/tag.consts";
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
    }
}

const SalarySlipListPage = () => {
    const navigate = useNavigate();
    const { sortHandler, linkHandler, moneyHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const { data, isLoading, isValidating } = useFrappeGetCall(
        SALARY_SLIP.GET_LIST, { filters: payload.args }, payload.swrKey, { revalidateIfStale: true }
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
                        navigate(`view?id=${ctx.row.getValue("name")}`)
                    }
                })
            }
        },
        {
            accessorKey: "payroll_entry",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Payrol Entry',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/salary-payroll-entry/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "employee_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Employee',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    align: 'start',
                    onClick: () => { navigate(`/app/employee/${get(ctx, 'row.original.employee')}`) }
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
            element: <FormInput type="date" placeholder="Posting Date" formik={formik} name="posting_date" />
        },
        {
            label: "Payroll Entry",
            fieldName: "payroll_entry",
            filterCondition: ["T0.payroll_entry", "="],
            element: <FormSearchableDropdown
                method={COMMON_METHODS.SEARCH}
                methodBody={{
                    "doctype": 'Payroll Entry',
                    "limit": 10,
                    "order_by": "name DESC"
                }}
                swrConfig={{ revalidateIfStale: true }}
                swrKey="salary-slip-filter-payroll"
                placeholder="Payroll Entry"
                formik={formik} name="payroll_entry" />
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
            <PageHeader title="Salary Slip" subtitle="Salary Payout" actions={[]} />
            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: SALARY_SLIP_TAG.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={tableData} />

            </Panel>
        </>

    )
}

export default SalarySlipListPage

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