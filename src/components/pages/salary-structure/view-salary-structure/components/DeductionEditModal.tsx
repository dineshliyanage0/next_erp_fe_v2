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
import { frappeErrorHandler } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const DeductionEditModal = ({ disclosure, tableData }: any) => {
    const { id }: any = useParams()
    const swrKey = SALARY_STRUCTURE_TAG.VIEW + id
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, SALARY_STRUCTURE_TAG.LIST] })

    const selectedRow = get(disclosure, 'state.selectedRow')
    const index = get(disclosure, 'state.index')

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

            toast.promise(updateDoc("Salary Structure", id, { deductions: clonedTableData }), {
                loading: "Saving...",
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success(_response) {
                    keyInvalidator([SALARY_STRUCTURE_TAG.LIST, SALARY_STRUCTURE_TAG.VIEW])
                    disclosure.onClose()
                    return 'Salary structure has been Saved sucsessfully';
                },
            })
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

    console.log(formik.values, 'asdasd')

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[450px]">
                <DialogHeader>
                    <DialogTitle>Edit Deduction Line</DialogTitle>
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
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={SALARY_STRUCTURE_TAG.SALARY_COMPONENTS_DEDUCTION_DD + get(formik.values, 'salary_component')}
                        methodBody={{ type: 'deduction', "selected_value": get(formik.values, 'salary_component') }}
                    />
                    <FormDropDown
                        isRequired
                        label="Include in Total"
                        name="do_not_include_in_total"
                        formik={formik}
                        options={yesNoOptionsV3}
                    />
                    <FormInput type="number" label="Amount" formik={formik} name={"amount"} />
                </div>
                <DialogFooter className="gap-2">
                    <Button disabled={updating} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={updating} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default DeductionEditModal;