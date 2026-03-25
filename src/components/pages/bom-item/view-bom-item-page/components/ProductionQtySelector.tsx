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
import { BOM_ITEMS_METHODS, ITEM_MASTER } from "@/consts/methods.consts";
import { BOM_ITEMS_TAG, ITEM_MASTER_TAGS, STOCK_ENTRY_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandler } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import moment from "moment";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";


const ProductionQtySelector = ({ disclosure, data }: any) => {

    const { call: processBomItem, loading } = useFrappePostCall(BOM_ITEMS_METHODS.PROCESS_BOM_ITEM)
    const swrKey = BOM_ITEMS_TAG.VIEW

    const formik = useFormik({
        initialValues: {
            posting_date: moment().format("YYYY-MM-DD"),
            posting_time: moment().format("HH:mm:ss"),
        },
        validationSchema: Yup.object({
            quantity: Yup.string().required("Quantity is required"),
            posting_date: Yup.string().required("Posting date is required"),
            posting_time: Yup.string().required("Posting time is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(processBomItem({ ...values, ...data }), {
                loading: "Processing...",
                error: (_error: Error) => {
                    return frappeErrorHandler(_error);
                },
                success(response: any) {
                    keyInvalidator([swrKey,STOCK_ENTRY_TAGS.STOCK_ENTRY_LIST,ITEM_MASTER_TAGS.STOCK_LEVEL_LIST])
                    return "BOM item has been proceed successfully";
                },
                finally() {
                    disclosure.onClose()
                }
            });
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[450px]">
                <DialogHeader>
                    <DialogTitle>Production BOM Item</DialogTitle>
                    <DialogDescription>
                        Production Quantity to Manufacture
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                    
                    <FormInput type="date" isRequired label="Posting Date" formik={formik} name="posting_date" />
                    <FormInput type="time" isRequired label="Posting Time" formik={formik} name="posting_time" />
                    <FormInput isRequired label="Quantity" formik={formik} name="quantity" />
                </div>
                <DialogFooter className="gap-2">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Process
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default ProductionQtySelector;