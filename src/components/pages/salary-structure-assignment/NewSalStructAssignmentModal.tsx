import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { COMMON } from "@/consts/methods.consts";
import { SALARY_STRUCTURE_ASSIGMENT_TAG, SALARY_STRUCTURE_TAG } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewSalStructAssignmentModal = ({ disclosure }: any) => {
    const { createDoc, loading } = useFrappeCreateDoc();
    const navigate = useNavigate();

    const formik = useFormik({
        initialValues: {

        },
        validationSchema: Yup.object({
            employee: Yup.string().required("Employee is required"),
            salary_structure: Yup.string().required("Salary structure is required"),
            from_date: Yup.string().required("From date is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc('Salary Structure Assignment', { ...values }), {
                loading: 'Saving...',
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res: any) {
                    const docName = res?.name
                    keyInvalidator([SALARY_STRUCTURE_TAG.LIST, SALARY_STRUCTURE_TAG.ASSIGNMENT_TABLE, SALARY_STRUCTURE_ASSIGMENT_TAG.LIST])
                    const navigationPath = docName ? `/app/salary-structure-assignment/${docName}` : "/app/salary-structure-assignment"
                    navigate(navigationPath)
                    return "New Salary Structure assignment has been created successfully.";
                }
            });
        }
    })

    useEffect(() => {
        formik.resetForm()
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[550px]">
                <DialogHeader>
                    <DialogTitle>New Salary Structure Assignment</DialogTitle>
                    <DialogDescription>
                        Assign a salary structure for an employee
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                    <FormSearchableDropdown method={COMMON.SEARCH} methodBody={{
                        doctype: "Employee",
                        reference_doctype: "Salary Structure Assignment",
                        page_length: 20,
                        query: "erpnext.controllers.queries.employee_query"
                    }}
                        isRequired
                        label="Employee"
                        name="employee"
                        formik={formik}
                        swrKey={SALARY_STRUCTURE_ASSIGMENT_TAG.EMPLOYEE_LIST_SINGLE_DD}
                        swrConfig={{ revalidateIfStale: true }}
                    />

                    <FormSearchableDropdown method={COMMON.SEARCH} methodBody={{
                        doctype: "Salary Structure",
                        reference_doctype: "Salary Structure Assignment",
                        page_length: 20,
                        filters: { "docstatus": 1, "is_active": "Yes" }
                    }}
                        isRequired
                        label="Salary Structure"
                        name="salary_structure"
                        formik={formik}
                        swrKey={SALARY_STRUCTURE_ASSIGMENT_TAG.SALARY_STRUCTURE_LIST_SINGLE_DD}
                        swrConfig={{ revalidateIfStale: true }}
                    />

                    <FormInput isRequired label="From Date" type="date" name="from_date" formik={formik} />
                </div>
                <DialogFooter className="gap-2">
                    <Button onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default NewSalStructAssignmentModal;