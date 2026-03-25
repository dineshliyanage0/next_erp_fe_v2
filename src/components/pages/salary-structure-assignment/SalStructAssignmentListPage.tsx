import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { SALARY_STRUCTURE, SALARY_STRUCTURE_ASSIGMENT } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusFilterList, docStatusMapper, yesNoOptionsV2 } from "@/consts/schema.consts";
import { SALARY_STRUCTURE_ASSIGMENT_TAG, SALARY_STRUCTURE_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";
import NewSalStructAssignmentModal from "./NewSalStructAssignmentModal";
import useDisclosure from "@/components/hooks/useDisclosure";

const initialArgs = {
    fields: ["*"],
    limit: 15,
    orderBy: {
        field: 'T0.creation',
        order: 'desc',
    },
    asDict: true,
}

const SalStructAssignmentListPage = () => {
    const navigate = useNavigate();
    const { linkHandler, sortHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();
    const singleAssignmentDisclosure = useDisclosure()

    const { data, isLoading, isValidating }: any = useFrappeGetCall(
        SALARY_STRUCTURE_ASSIGMENT.GET_LIST, { filters: payload.args }, payload.swrKey
    );

    const loading: boolean = isLoading || isValidating
    const tableData = get(data, "message", [])

    const pageActions: PageHeaderActions = [
        {
            text: "New Assignment",
            onClick: () => {
                singleAssignmentDisclosure.onOpen()
            },
            buttonVariant: "default"
        },
        {
            text: "Bulk Assignment",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        },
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
            accessorKey: "salary_structure",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Salary Structure',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/salary-structure/${get(ctx.row.original, "salary_structure")}`)
                    }
                })
            }
        },
        {
            accessorKey: "employee_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Employee Name',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/employee/${get(ctx.row.original, "employee")}`)
                    }
                })
            }
        },
        {
            accessorKey: "designation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Designation',
                })
            },
        },
        {
            accessorKey: "from_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'From Date',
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
            label: "Salary Structure",
            fieldName: "salary_structure",
            filterCondition: ["T0.salary_structure", "like"],
            element: <FormInput placeholder="Salary Structure" formik={formik} name="salary_structure" />
        },
        {
            label: "Employee",
            fieldName: "employee_name",
            filterCondition: ["T0.employee_name", "like"],
            element: <FormInput placeholder="Employee Name" formik={formik} name="employee_name" />
        },
        {
            label: "Designation",
            fieldName: "designation",
            filterCondition: ["T0.designation", "like"],
            element: <FormInput placeholder="Designation" formik={formik} name="designation" />
        },
        {
            label: "From Date",
            fieldName: "from_date",
            filterCondition: ["T0.from_date", ">="],
            element: <FormInput type="date" placeholder="From Date" formik={formik} name="from_date" />
        },
        {
            label: "To Date",
            fieldName: "to_date",
            filterCondition: ["T0.from_date", "<="],
            element: <FormInput type="date" placeholder="To Date" formik={formik} name="to_date" />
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
            <PageHeader title="Salary Structure Assignment" subtitle="Salary Payout" actions={pageActions} />
            <Panel>
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-255px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: SALARY_STRUCTURE_ASSIGMENT_TAG.LIST,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={tableData} />
                <NewSalStructAssignmentModal disclosure={singleAssignmentDisclosure} />
            </Panel>
        </>
    )
}

export default SalStructAssignmentListPage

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