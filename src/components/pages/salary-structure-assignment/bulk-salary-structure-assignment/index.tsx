import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { COMMON, SALARY_STRUCTURE_ASSIGMENT } from "@/consts/methods.consts";
import { SALARY_STRUCTURE_ASSIGMENT_TAG, SALARY_STRUCTURE_TAG } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { get, isEmpty } from "lodash";
import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import EmployeesTable from "./components/EmployeesTable";

const NewSalaryStructureAssignmentPage = () => {
    const navigate = useNavigate();
    const tableRef = React.useRef<any>();

    const { call, loading } = useFrappePostCall(SALARY_STRUCTURE_ASSIGMENT.CREATE_BULK_ASSIGMENT);

    const formik = useFormik({
        initialValues: {

        },
        validationSchema: Yup.object({
            salary_structure: Yup.string().required("Salary structure is required"),
            from_date: Yup.string().required("From date is required"),
        }),
        onSubmit: (values: any) => {
            let employees = tableRef.current?.getSelectedList()
            employees = employees?.map((item: any) => (get(item, 'original')))

            if (isEmpty(employees)) {
                toast.warning('Please select al least one employee')
                return
            }

            toast.promise(call({ ...values, employees }), {
                loading: 'Saving...',
                error: (error: any) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res: any) {
                    const _server_messages = res?._server_messages
                    const navigationPath = `/app/salary-structure-assignment`
                    navigate(navigationPath, { replace: true })
                    if (_server_messages) {
                        return frappeErrorHandlerV2(res)
                    }
                    keyInvalidator([SALARY_STRUCTURE_ASSIGMENT_TAG.LIST,SALARY_STRUCTURE_TAG.ASSIGNMENT_TABLE])
                    return "Salary Structure  has been assigned for selected employees successfully.";
                }
            });
        }
    });

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            onClick: formik.resetForm,
            buttonVariant: "destructive"
        }
    ]


    return (
        <div>
            <PageHeader enableBackButton title="New Salary Structure Assignment" subtitle="Salary Structure Assignment"
                actions={pageActions} />
            <Panel classNames="grid md:grid-cols-4 gap-3" disabled={loading} title={"Basic Information"}>
                <FormSearchableDropdown method={COMMON.SEARCH} methodBody={{
                    doctype: "Salary Structure",
                    reference_doctype: "Salary Structure Assignment",
                    page_length: 20,
                    filters: { "docstatus": 1, "is_active": "Yes" }
                }} isRequired label="Salary Structure" name="salary_structure" formik={formik} />

                <FormInput isRequired label="From Date" type="date" name="from_date" formik={formik} />

                {/* <FormSearchableDropdown
                    method={SALARY_STRUCTURE_ASSIGMENT.GET_PAYROLL_ACCOUNTS_DD}
                    methodBody={{}}
                    isRequired
                    label="Salary Structure"
                    name="payroll_payable_account"
                    formik={formik}
                /> */}
            </Panel>
            <div className="mt-3">
                <EmployeesTable ref={tableRef} formik={formik} />
            </div>
        </div>
    )
}

export default NewSalaryStructureAssignmentPage