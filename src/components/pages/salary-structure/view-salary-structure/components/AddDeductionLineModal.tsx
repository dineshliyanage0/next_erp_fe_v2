import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { htmlSanitizer } from "@/components/libs/libs";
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
import { SALARY_STRUCTURE_TAG, PURCHASE_ORDER_TAGS, PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandler } from "@/utils/utils";
import { useFormik } from "formik";
import { useFrappeUpdateDoc, keyInvalidator } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";


const AddDeductionLineModal = ({ disclosure }: any) => {
    const { id }: any = useParams()
    const swrKey = SALARY_STRUCTURE_TAG.VIEW + id

    const currentValues = get(disclosure, 'state.currentValues')
    const { updateDoc, loading: updating } = useFrappeUpdateDoc({ invalidateKeys: [swrKey, SALARY_STRUCTURE_TAG.LIST] })

    const formik = useFormik({
        initialValues: {
            do_not_include_in_total: 0
        },
        validationSchema: Yup.object({
            salary_component: Yup.string().required("Salary component is required"),
            do_not_include_in_total: Yup.boolean().required("Include in total is required"),
        }),
        onSubmit: (values: any) => {

            toast.promise(updateDoc("Salary Structure", id, { deductions: [values, ...currentValues] }), {
                loading: "Saving...",
                error: (error: any) => {
                    return frappeErrorHandler(error)
                },
                success(_response) {
                    keyInvalidator([SALARY_STRUCTURE_TAG.LIST, SALARY_STRUCTURE_TAG.VIEW])
                    disclosure.onClose()
                    return 'Salary structure has been updated';
                },
            })
        }
    })

    useEffect(() => {
        formik.resetForm()
        formik.setFieldValue('do_not_include_in_total', 0)
    }, [disclosure.isOpen])


    const amount = get(formik, 'values.salary_component_meta.amount')

    useEffect(() => {
        formik.setFieldValue('amount', amount)
    }, [amount])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[450px]">
                <DialogHeader>
                    <DialogTitle>Add Deduction Line</DialogTitle>
                    <DialogDescription>
                        Add New Line to Deduction Table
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
                        swrKey={SALARY_STRUCTURE_TAG.SALARY_COMPONENTS_DEDUCTION_DD}
                        methodBody={{ type: 'deduction' }}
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
                    <Button onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button onClick={formik.submitForm} disabled={updating} className="flex gap-2" type="submit">
                        Add
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default AddDeductionLineModal;