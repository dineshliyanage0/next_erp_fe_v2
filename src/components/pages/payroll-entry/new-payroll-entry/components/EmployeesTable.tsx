import { CustomTable } from "@/components/common/custom-table/CustomTable";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { Button } from "@/components/ui/button";
import { SALARY_PAYROLL_ENTRY } from "@/consts/methods.consts";
import { SALARY_PAYROLL_ENTRY_TAG } from "@/consts/tag.consts";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { cloneDeep, get } from "lodash";
import { Plus } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const EmployeesTable = ({ formik }: any) => {

    const { cellHandler, actionHandler, sortHandler } = useCustomTable()
    const employees = get(formik, 'values.employees', [])

    const { payroll_frequency, start_date, end_date } = formik.values;
    const employeeDropDownSwrKey: any = useSwrKey(SALARY_PAYROLL_ENTRY_TAG.EMPLOYEE_LIST_DD, [payroll_frequency, start_date, end_date])

    const childFormik: any = useFormik({
        initialValues: {
            employee: "",
        },
        validationSchema: Yup.object({
            employee: Yup.string().required("Employee is required"),
        }),
        onSubmit: (values) => {
            const isExsists = employees.some((item: any) => item.employee == values.employee)
            if (isExsists) {
                toast.warning('This employee already exists')
                return
            }

            const employeeName = get(values, 'employee_meta.label')
            formik.setFieldValue('employees', [{ ...values, "employee_name": employeeName }, ...employees])
            childFormik.resetForm()
        }
    });

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "employee",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Employee',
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
                    text: 'Name',
                })
            },
            cell(ctx) {
                return cellHandler({
                    context: ctx,
                    align: 'start',
                    accessorKey: 'employee_name'
                })
            },
        },
        {
            accessorKey: "_",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Actions',
                    align: 'end'
                })
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                onClick: () => {
                                    let items = cloneDeep(employees)
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    formik.setFieldValue('employees', items)
                                }
                            }
                        ])}
                    </div>
                )
            },
        },
    ]

    useEffect(() => {
        childFormik.resetForm()
        formik.setFieldValue('employees', [])
    }, [employeeDropDownSwrKey])

    return (
        <>
            <Panel title="Employees" >
                <div className="grid grid-cols-4 gap-3">
                    <FormDropDown
                        isRequired
                        label="Employee"
                        name="employee"
                        formik={childFormik}
                        method={SALARY_PAYROLL_ENTRY.GET_EMPLOYEES_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={employeeDropDownSwrKey}
                        methodBody={{
                            "payroll_frequency": payroll_frequency,
                            "start_date": start_date,
                            "end_date": end_date
                        }}
                    />
                </div>

                <div className="flex justify-end w-full gap-3 mt-3">
                    <Button size={"sm"} className="flex gap-2 pl-2" variant="outline"
                        onClick={childFormik.submitForm}>
                        <Plus className="h-4" /> Add Line
                    </Button>
                </div>

                <CustomTable disableExport searchable={false} pagination={false} showColumnFilters={false}
                    columns={columns}
                    data={employees} />
            </Panel>
        </>
    )
}

export default EmployeesTable