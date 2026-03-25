import { CustomTable } from "@/components/common/custom-table/CustomTable"
import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import { Panel } from "@/components/common/panel/Panel"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { useRequestData } from "@/components/hooks/useRequestData"
import { CustomTableFilterType } from "@/components/hooks/useTableFilters"
import { SALARY_STRUCTURE } from "@/consts/methods.consts"
import { docStatusColorSchema, docStatusFilterList, docStatusMapper } from "@/consts/schema.consts"
import { SALARY_STRUCTURE_TAG } from "@/consts/tag.consts"
import { ColumnDef } from "@tanstack/react-table"
import { useFormik } from "formik"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useNavigate, useParams } from "react-router-dom"

const initialArgs = {
    fields: ["*"],
    limit: 15,
    orderBy: {
        field: 'T0.creation',
        order: 'desc',
    },
    asDict: true,
}

const AssignmentTable = () => {
    const { id }: any = useParams()
    const navigate = useNavigate()
    const swrKey = SALARY_STRUCTURE_TAG.ASSIGNMENT_TABLE + id
    const { payload, setRequestData } = useRequestData();

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(
        SALARY_STRUCTURE.GET_ASSIGNMENTS, { filters: payload.args, id }, payload.swrKey
    );
    const { cellHandler, sortHandler, linkHandler, badgeHandler } = useCustomTable()

    const data = get(_data, 'message', [])
    const loading = isLoading || isValidating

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
                    align: 'start',
                    accessorKey: 'name',
                    onClick: () => navigate(`/app/salary-structure-assignment/${get(ctx.row.original, 'name')}`)
                })
            }
        },
        {
            accessorKey: "employee_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'start',
                    text: 'Employee',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'name',
                    onClick: () => navigate(`/app/employee/${get(ctx.row.original, 'employee')}`)
                })
            }
        },
        {
            accessorKey: "designation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Designation',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'designation'
                })
            },
        },
        {
            accessorKey: "from_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'From Date',
                    align: 'start'
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'from_date'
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
            <Panel >
                <CustomTable
                    containerClassName="overflow-y-auto max-h-[calc(100vh-320px)]"
                    virtualized
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: swrKey,
                        setRequestData
                    }} isLoading={loading} columns={columns} data={data} />
            </Panel>
        </>
    )
}

export default AssignmentTable