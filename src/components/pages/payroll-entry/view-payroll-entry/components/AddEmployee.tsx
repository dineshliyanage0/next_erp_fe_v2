import FormDropDown from "@/components/common/form-components/FormDropDown";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { SALARY_PAYROLL_ENTRY } from "@/consts/methods.consts";
import { SALARY_PAYROLL_ENTRY_TAG } from "@/consts/tag.consts";
import { frappeErrorHandler } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";


const AddEmployee = ({ disclosure }: any) => {
    const { id }: any = useParams()
    const currentValues = get(disclosure, 'state.employees')
    const employeeDDValues = get(disclosure, 'state.employeeDDValues')
    const allValues = get(disclosure, 'state.allValues')
    const { updateDoc, loading: updating } = useFrappeUpdateDoc()

    const formik = useFormik({
        initialValues: {
            do_not_include_in_total: 0
        },
        validationSchema: Yup.object({
            employee: Yup.string().required("Employee is required"),
        }),
        onSubmit: (values: any) => {
            const isExsists = currentValues.some((item: any) => item.employee == values.employee)
            if (isExsists) {
                toast.warning('This employee already exists')
                return
            }
            toast.promise(updateDoc("Payroll Entry", id, { ...allValues, employees: [values, ...currentValues] }), {
                loading: "Saving...",
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success(_response) {
                    keyInvalidator([SALARY_PAYROLL_ENTRY_TAG.LIST, SALARY_PAYROLL_ENTRY_TAG.VIEW])
                    formik.resetForm()
                    disclosure.onClose()
                    return 'Payroll Entry has been updated';
                },
            })
        }
    })

    useEffect(() => {
        if (disclosure.isOpen) {
            formik.resetForm()
        }

    }, [disclosure.isOpen])


    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[450px]">
                <DialogHeader>
                    <DialogTitle>Add Employee</DialogTitle>
                    <DialogDescription>
                        Add New Employee to Payroll Entry
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">
                    <FormDropDown
                        isRequired
                        label="Employee"
                        name="employee"
                        formik={formik}
                        method={SALARY_PAYROLL_ENTRY.GET_EMPLOYEES_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={'sdsdsd'}
                        methodBody={employeeDDValues}
                    />

                </div>
                <DialogFooter className="gap-2">
                    <Button onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button onClick={formik.submitForm} disabled={updating} className="flex gap-2" type="submit">
                        Add
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default AddEmployee;