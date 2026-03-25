import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { COMMON_METHODS, PURCHASE_ORDER } from "@/consts/methods.consts";
import { UOM } from "@/consts/schema.consts";
import { useFormik } from "formik";
import { useFrappePostCall } from "frappe-react-hooks";
import { cloneDeep, get } from "lodash";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import * as Yup from "yup";

const ItemLineEditModal = ({ parentFormik, itemLineEditDisclosure }: any) => {
    const { isOpen, setIsOpen, state, onClose }: any = itemLineEditDisclosure
    const { call, loading } = useFrappePostCall(PURCHASE_ORDER.GET_ITEM_LINE_DETAILS)
    const tableData = get(parentFormik.values, 'items', [])

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            qty: Yup.number().required("Quantity is required").typeError('Quantity Should be number'),
        }),
        onSubmit: (values: any) => {

            call(values).then((res: any) => {
                const lineDetails = get(res, 'message', {})
                const tableRow = {
                    rate: get(formik.values, 'rate') ? get(formik.values, 'rate') : get(lineDetails, 'price_list_rate'),
                    item_name: lineDetails?.description,
                    item_code: lineDetails?.item_code,
                    schedule_date: lineDetails?.schedule_date,
                    net_rate: lineDetails?.net_rate,
                    tax_amount: lineDetails?.tax_amount,
                    qty: lineDetails?.qty,
                    uom: lineDetails?.uom,
                    tax_rate: lineDetails?.tax_rate,
                    line_total: lineDetails?.line_total,
                    name: get(values, 'name'),
                }

                const lines = cloneDeep(tableData)
                lines[get(values, 'index')] = tableRow

                parentFormik.setFieldValue('items', [...lines])
                formik.resetForm()

            })

            setIsOpen(false)
        }
    });

    useEffect(() => {
        if (isOpen) {
            formik.setValues({ ...state })
        }
    }, [isOpen])

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="rounded-lg">
                <DialogHeader>
                    <DialogTitle>Update Line</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-3">
                    <FormInput isRequired type="number" label="Qty" name="qty" formik={formik} />
                    <FormInput type="number" label="Unit Price" formik={formik} name="rate" />
                    <FormDropDown method={COMMON_METHODS.GET_UOM_DD} swrConfig={{ revalidateIfStale: true }} label="UOM" name="uom" formik={formik} />
                </div>

                <DialogFooter className="flex flex-col gap-3">
                    <Button disabled={loading} onClick={onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    );
}

export default ItemLineEditModal;