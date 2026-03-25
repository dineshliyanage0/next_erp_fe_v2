import { CustomTable } from "@/components/common/custom-table/CustomTable"
import MessageBox from "@/components/common/message-box/MessageBox"
import { Panel } from "@/components/common/panel/Panel"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { SALARY_STRUCTURE_ASSIGMENT } from "@/consts/methods.consts"
import { SALARY_STRUCTURE_ASSIGMENT_TAG } from "@/consts/tag.consts"
import { ColumnDef } from "@tanstack/react-table"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { forwardRef, useImperativeHandle, useState } from "react"

const EmployeesTable = forwardRef(({ formik }: any, ref) => {
    const from_date = get(formik, 'values.from_date')
    const salary_structure = get(formik, 'values.salary_structure')

    const { cellHandler, sortHandler } = useCustomTable()
    const swrKey = (from_date && salary_structure) ? useSwrKey(SALARY_STRUCTURE_ASSIGMENT_TAG.EMPLOYEE_LIST, [from_date, salary_structure]) : null
    const { data, isLoading, isValidating } = useFrappeGetCall(SALARY_STRUCTURE_ASSIGMENT.GET_EMPLOYEE_LIST, { from_date, salary_structure }, swrKey, { revalidateIfStale: true })

    const tableData = get(data, 'message', [])
    const [selectedList, setSelectedList] = useState()
    const loading = isLoading || isValidating

    useImperativeHandle(ref, () => ({
        getSelectedList: () => selectedList
    }))

    if (!(from_date && salary_structure)) {
        return (
            <MessageBox>
                <p>Please Select a salary structure and from date to load the employees</p>
            </MessageBox>
        )
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "employee",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Employee ID',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'employee'
                })
            }
        },
        {
            accessorKey: "employee_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    align: 'start',
                    text: 'Employee Name',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'employee_name'
                })
            }
        },
    ]

    return (
        <Panel title="Employees">
            <CustomTable setSelectedRows={setSelectedList} selection disableExport pagination={false} showColumnFilters={false}
                columns={columns}
                isLoading={loading}
                data={tableData} />
        </Panel>
    )
})

export default EmployeesTable