import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { SALARY_STRUCTURE } from "@/consts/methods.consts";
import { yesNoOptionsV3 } from "@/consts/schema.consts";
import { SALARY_STRUCTURE_TAG } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { cloneDeep, get } from "lodash";
import { useEffect } from "react";
import * as Yup from "yup";


const DeductionEditModal = ({ disclosure, parentFormik }: any) => {

    const selectedRow = get(disclosure, 'state.selectedRow')
    const index = get(disclosure, 'state.index')
    const tableData = get(parentFormik, 'values.deductions')

    const formik = useFormik({
        initialValues: {

        },
        validationSchema: Yup.object({
            salary_component: Yup.string().required("Salary component is required"),
            do_not_include_in_total: Yup.boolean().required("Include in total is required"),
        }),
        onSubmit: (values: any) => {
            let clonedTableData: any = cloneDeep(tableData)
            clonedTableData[index] = values
            parentFormik.setFieldValue('deductions', clonedTableData)
            disclosure.onClose()
        }
    })

    useEffect(() => {
        if (disclosure.isOpen) {
            formik.setValues(selectedRow);
            return
        }
        formik.resetForm()
    }, [disclosure.isOpen])


    const amount = get(formik, 'values.salary_component_meta.amount')

    useEffect(() => {
        if (get(formik, 'values.salary_component') !== get(selectedRow, 'salary_component')) {
            formik.setFieldValue('amount', amount)
        }
    }, [amount])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[450px]">
                <DialogHeader>
                    <DialogTitle>Edit Line</DialogTitle>
                    <DialogDescription>
                        Edit the Deduction Table Line
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                    <FormDropDown
                        isRequired
                        label="Salary Component"
                        name="salary_component"
                        formik={formik}
                        method={SALARY_STRUCTURE.GET_SALARY_COMPONENTS_DD}
                        swrKey={SALARY_STRUCTURE_TAG.SALARY_COMPONENTS_DEDUCTION_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        methodBody={{ type: 'deduction' }}
                    />
                    <FormDropDown
                        isRequired
                        label="Include in Total"
                        name="do_not_include_in_total"
                        formik={formik}
                        options={yesNoOptionsV3}
                    />
                    <FormInput label="Amount" type="number" formik={formik} name={"amount"} />
                </div>
                <DialogFooter className="gap-2">
                    <Button onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button onClick={formik.submitForm} className="flex gap-2" type="submit">
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default DeductionEditModal;