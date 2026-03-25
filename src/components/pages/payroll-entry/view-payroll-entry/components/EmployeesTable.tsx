import { CustomTable } from "@/components/common/custom-table/CustomTable";
import { Panel, PanelActionType } from "@/components/common/panel/Panel";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import useDisclosureState from "@/components/hooks/useDisclosureState";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { SALARY_PAYROLL_ENTRY } from "@/consts/methods.consts";
import { SALARY_PAYROLL_ENTRY_TAG } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { keyInvalidator, useFrappePostCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, get, isArray, size } from "lodash";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const EmployeesTable = ({ formik }: any) => {
    const { cellHandler, actionHandler, sortHandler, linkHandler } = useCustomTable()
    const navigate = useNavigate()

    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { showConfirmationDialog } = useConfirmationDialog()
    const id: any = get(formik, 'values.name')
    const swrKey: any = id ? useSwrKey(SALARY_PAYROLL_ENTRY_TAG.VIEW, [id]) : null

    const employees = get(formik, 'values.employees', [])
    const { call: getEmployees, loading: loadingEmployees } = useFrappePostCall(SALARY_PAYROLL_ENTRY.GET_EMPLOYEES)
    const { payroll_frequency, start_date, end_date } = formik.values;
    const docstatus = get(formik, 'values.docstatus')
    const isEditable = docstatus == 0 ? true : false

    const getEmployeesHandler = () => {
        getEmployees({ payroll_frequency, start_date, end_date, }).then((res: any) => {
            const employess = get(res, 'message', [])

            if (isArray(employess)) {
                if (id) {
                    toast.promise(updateDoc("Payroll Entry", id, {
                        ...formik.values, employees: employess
                    }), {
                        loading: "Saving...",
                        error: (error: any) => {
                            return frappeErrorHandlerV2(error)
                        },
                        success() {
                            keyInvalidator([swrKey, SALARY_PAYROLL_ENTRY_TAG.LIST])
                            return "Payroll Entry has been updated";
                        }
                    });
                } else {
                    toast.error("The document id cannot be found")
                }
            }
        }).catch((error: any) => {
            toast.warning(frappeErrorHandlerV2(error))
        })
    }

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
                return linkHandler({
                    context: ctx,
                    align: 'start',
                    onClick: () => { navigate(`/app/employee/${ctx.getValue()}`) }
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
        ...isEditable ? [{
            accessorKey: "_",
            header(ctx: any) {
                return sortHandler({
                    context: ctx,
                    text: 'Actions',
                    align: 'end'
                })
            },
            cell(ctx: any) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                className: "text-red-500",
                                isDisabled: updating,
                                onClick: () => {
                                    let items = cloneDeep(employees)
                                    const index = ctx.row.index
                                    items.splice(index, 1);

                                    if (size(items) <= 0) {
                                        toast.warning('The document should have at least one employee.')
                                        return
                                    }

                                    showConfirmationDialog({
                                        title: "Remove Employee",
                                        description: "Are you sure, You want to remove this employee?",
                                        onConfirm: () => {
                                            if (id) {
                                                toast.promise(updateDoc("Payroll Entry", id, { employees: items }), {
                                                    loading: "updating...",
                                                    error: (error: any) => {
                                                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                                                        return frappeErrorHandlerV2(err_msg)
                                                    },
                                                    success() {
                                                        keyInvalidator([SALARY_PAYROLL_ENTRY_TAG.VIEW, SALARY_PAYROLL_ENTRY_TAG.LIST])
                                                        return 'Payroll Entry has been updated';
                                                    }
                                                });
                                            } else {
                                                toast.error("The document id cannot be found")
                                            }
                                        }
                                    })
                                }
                            }
                        ])}
                    </div>
                )
            },
        },] : []
    ]

    return (
        <>
            <Panel title="Employees" actions={[]}>
                <CustomTable disableExport searchable={false} pagination={false} isLoading={loadingEmployees} showColumnFilters={false}
                    columns={columns}
                    data={employees} />
            </Panel>
        </>
    )
}

export default EmployeesTable