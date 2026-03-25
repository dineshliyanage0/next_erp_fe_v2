import { CustomTable } from "@/components/common/custom-table/CustomTable";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { useObjChange } from "@/components/hooks/useObjChange";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { Checkbox } from "@/components/ui/checkbox";
import { ATTENDANCE } from "@/consts/methods.consts";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { ATTENDANCE_TAG } from "@/consts/tag.consts";
import { dateFormatter, frappeErrorHandler } from "@/utils/utils";
import { CheckedState } from "@radix-ui/react-checkbox";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, get, size } from "lodash";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const ViewAttendancePage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate()
    const swrKey = id ? useSwrKey(ATTENDANCE_TAG.VIEW, [id]) : null
    const { data: _data, isLoading, isValidating } = useFrappeGetCall(ATTENDANCE.GET_ATTENDANCE_SHEET, { id }, swrKey)
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()
    const { deleteDoc, loading: deleling } = useFrappeDeleteDoc()
    const { sortHandler, cellHandler, headerHandler } = useCustomTable()
    const { showConfirmationDialog } = useConfirmationDialog()

    const data = get(_data, 'message', {})
    const docStatus = get(data, 'docstatus', 0)
    const isEditable = Boolean(docStatus == 0)

    const loading = isValidating || updating || isLoading || deleling

    const formik = useFormik({
        initialValues: {
            employees: [],
            name: null
        },
        onSubmit: (values) => {
            const modifiedValues = { "employees": get(values, 'employees') }
            if (!id) {
                return
            }
            toast.promise(updateDoc("Petro Attendance Sheet", id, modifiedValues), {
                loading: "saving...",
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success(res: any) {
                    formik.resetForm();
                    if (swrKey) {
                        keyInvalidator([swrKey])
                    }
                    return "Attendance sheet has been updated successfully!";
                }
            });
        },
    })

    const { isChanged, setInitialObj } = useObjChange(get(formik.values, 'employees', []))

    useEffect(() => {
        formik.setFieldValue('employees', get(data, 'employees', []))
        setInitialObj(get(data, 'employees'), [])
    }, [JSON.stringify(data)])

    const employees = get(formik.values, 'employees', [])
    const totalEmployees = size(employees)

    const totalFullDayLeaves = employees.reduce((count: any, row: any) => {
        return (!row.full_day && !row.half_day) ? count + 1 : count;
    }, 0);

    const totalHalfDayLeaves = employees.reduce((count: any, row: any) => {
        return row.half_day ? count + 1 : count;
    }, 0);

    const fullDayPresentCount = employees.reduce((count: any, row: any) => {
        return row.full_day ? count + 1 : count;
    }, 0);


    const submitHandler = () => {
        if (!id) return
        showConfirmationDialog({
            title: "Confirmation Required",
            description: "Are you sure, You want to submit this document?",
            onConfirm: () => {
                const modifiedValues = { "docstatus": 1 }
                toast.promise(updateDoc("Petro Attendance Sheet", id, modifiedValues), {
                    loading: "Submitting...",
                    error: (error: any) => {
                        return frappeErrorHandler(error)
                    },
                    success(res: any) {
                        formik.resetForm();
                        if (swrKey) {
                            keyInvalidator([swrKey, ATTENDANCE_TAG.LIST])
                        }
                        return "Attendance sheet has been submitted successfully!";
                    }
                });
            }
        })
    }

    const deleteHandler = () => {
        if (!id) return

        showConfirmationDialog({
            title: "Confirmation Required",
            description: "Are you sure, You want to delete this document?",
            onConfirm: () => {
                toast.promise(deleteDoc("Petro Attendance Sheet", id), {
                    loading: "Deleting...",
                    error: (error: any) => {
                        return frappeErrorHandler(error)
                    },
                    success(res: any) {
                        formik.resetForm();
                        if (swrKey) {
                            keyInvalidator([swrKey, ATTENDANCE_TAG.LIST])
                        }
                        navigate('/app/attendance-sheet')
                        return "Attendance sheet has been deleted successfully!";
                    }
                });
            }
        })

    }

    const cancelHandler = () => {
        if (!id) return

        showConfirmationDialog({
            title: "Confirmation Required",
            description: "Are you sure, You want to cancel this document?",
            onConfirm: () => {
                toast.promise(updateDoc("Petro Attendance Sheet", id, { docstatus: 2 }), {
                    loading: "Deleting...",
                    error: (error: any) => {
                        return frappeErrorHandler(error)
                    },
                    success(res: any) {
                        formik.resetForm();
                        if (swrKey) {
                            keyInvalidator([swrKey, ATTENDANCE_TAG.LIST])
                        }
                        navigate('/app/attendance-sheet')
                        return "Attendance sheet has been canceled successfully!";
                    }
                });
            }
        })
    }

    const onChange = (value: boolean, name: string, line_id: string) => {
        const employees: any = cloneDeep(get(formik, 'values.employees', []));
        const index = employees.findIndex((emp: any) => emp.name === line_id);

        if (index !== -1) {
            const updatedEmployee = { ...employees[index] };

            if (name == 'full_day') {
                updatedEmployee.full_day = value ? 1 : 0;
                updatedEmployee.half_day = 0;
            }

            if (name == 'half_day') {
                updatedEmployee.half_day = value ? 1 : 0;
                updatedEmployee.full_day = 0;
            }
            employees[index] = updatedEmployee;
            formik.setFieldValue('employees', employees);
        }
    };

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: loading,
            hide: !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Submit",
            onClick: submitHandler,
            isDisabled: loading,
            hide: isChanged || [1, 2].includes(docStatus),
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: deleteHandler,
            isDisabled: loading,
            hide: !Boolean(docStatus == 0),
            buttonVariant: "destructive"
        },
        {
            text: "Cancel",
            onClick: cancelHandler,
            isDisabled: loading,
            hide: !Boolean(docStatus == 1),
            buttonVariant: "destructive"
        },
    ]

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "employee_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Employee',
                })
            },
            cell(ctx) {
                return cellHandler(
                    {
                        context: ctx,
                        align: 'start',
                        accessorKey: 'employee_name'
                    }
                )
            }
        },
        {
            accessorKey: "full_day",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Full Day',
                })
            },
            cell(ctx) {
                return <CheckBox onChange={onChange} value={ctx.getValue() ? 1 : 0} line_id={ctx.row.original.name} name={'full_day'} isEditable={isEditable} />
            }
        },
        {
            accessorKey: "half_day",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Half Day',
                })
            },
            cell(ctx) {
                return <CheckBox onChange={onChange} value={ctx.getValue() ? 1 : 0} line_id={ctx.row.original.name} name={'half_day'} isEditable={isEditable} />
            }
        }
    ]

    return (
        <div>
            <PageHeader status={get(docStatusMapper, docStatus)} statusColorSchema={get(docStatusColorSchema, docStatus)} enableBackButton actions={pageActions} title={get(data, 'date', "")} subtitle="Attendance Sheet" />
            <div className="grid grid-cols-2 gap-3">
                <TupleCard isLoading={isLoading} title="Attendance Information">
                    <TupleCardLine title="Total employees"
                        value={totalEmployees as any} />
                    <TupleCardLine title="Full Day Leave Count" value={totalFullDayLeaves} />
                    <TupleCardLine title="Half Day Leave Count" value={totalHalfDayLeaves} />
                    <TupleCardLine title="Full Day Present Count" value={fullDayPresentCount} />
                </TupleCard>

                <TupleCard isLoading={isLoading} title="Document Information">
                    <TupleCardLine title="Created On" value={dateFormatter(get(data, 'creation'))} />
                    <TupleCardLine title="Modified On" value={dateFormatter(get(data, 'modified'))} />
                    <TupleCardLine title="Owner" value={get(data, 'owner')} />
                    <TupleCardLine title="Modified By" value={get(data, 'modified_by')} />
                </TupleCard>

            </div>
            <Panel>
                <CustomTable
                    showColumnFilters={false} isLoading={loading} columns={columns} data={get(formik, 'values.employees', [])} />
            </Panel>
        </div>
    )
}

export default ViewAttendancePage

const CheckBox = ({ onChange, value = 0, name = null, line_id = null, isEditable = true }: any) => {

    const onCheckedChange = (checkValue: CheckedState) => {
        onChange(checkValue, name, line_id)
    }

    return (
        <Checkbox id={line_id + name} name={name}
            key={line_id + name}
            checked={Boolean(value)}
            onCheckedChange={onCheckedChange}
            disabled={!isEditable} />
    )
}