import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { ITEM_MASTER } from "@/consts/methods.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeUpdateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const EditItemPriceListModal = ({ disclosure , rowData }: any) => {
    const { updateDoc, loading } = useFrappeUpdateDoc({ invalidateKeys: [] })


    const formik = useFormik({
        initialValues: {...rowData},
        validationSchema: Yup.object({
            price_list: Yup.string().required("Price List is required"),
            price_list_rate: Yup.string().required("Rate is required")
        }),
        onSubmit: (values: any) => {
            toast.promise(updateDoc("Item Price",values.name, { ...values }), {
                loading: "Saving...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    disclosure.onClose();
                    formik.resetForm();
                    keyInvalidator(["item-price-list-"])
                    return "Item Price has been updated successfully!";
                }
            });
        }
    })

    useEffect(()=>{
        formik.setValues(rowData);
    },[rowData])


    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Edit Item Price</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4">
                    <FormDropDown label="Price List" formik={formik} method={ITEM_MASTER.GET_PRICE_LIST}
                        name="price_list" isRequired />
                    <FormInput label="Rate" formik={formik} name="price_list_rate" isRequired />
                </div>
                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
}

export default EditItemPriceListModal