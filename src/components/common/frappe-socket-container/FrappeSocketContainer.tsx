import { SALARY_PAYROLL_ENTRY_TAG, SALARY_SLIP_TAG, SALARY_STRUCTURE_ASSIGMENT_TAG } from "@/consts/tag.consts"
import { keyInvalidator, useFrappeEventListener } from "frappe-react-hooks"

const FrappeSocketContainer = () => {
    useFrappeEventListener("completed_salary_slip_creation", (res: any) => {
        keyInvalidator([SALARY_PAYROLL_ENTRY_TAG.VIEW, SALARY_PAYROLL_ENTRY_TAG.SALARY_SLIPS, SALARY_SLIP_TAG.LIST])
    })

    useFrappeEventListener("completed_salary_slip_submission", (res: any) => {
        keyInvalidator([SALARY_PAYROLL_ENTRY_TAG.VIEW, SALARY_PAYROLL_ENTRY_TAG.SALARY_SLIPS, SALARY_SLIP_TAG.LIST])
    })

    useFrappeEventListener("completed_bulk_salary_structure_assignment", (res: any) => {
        keyInvalidator([SALARY_STRUCTURE_ASSIGMENT_TAG.LIST])
    })

    return <></>
}

export default FrappeSocketContainer