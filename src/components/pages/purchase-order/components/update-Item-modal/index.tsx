import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { LoaderIcon } from "lucide-react"
import PoItemsTable from "./PoItemsTable"
import { useFormik } from "formik"
import { useEffect } from "react"
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks"
import { PURCHASE_ORDER } from "@/consts/methods.consts"
import { toast } from "sonner"
import { get } from "lodash"
import { htmlSanitizer } from "@/components/libs/libs"
import { PURCHASE_ORDER_TAGS, PURCHASE_RECEIPT_TAGS } from "@/consts/tag.consts"

const UpdateItemModal = ({ updateItemDisclosure, purchase_order }: any) => {
    const { onOpen, setIsOpen, isOpen, onClose }: any = updateItemDisclosure
    const { call, loading } = useFrappePostCall(PURCHASE_ORDER.UPDATE_ITEMS)

    const formik = useFormik({
        initialValues: {
        },
        onSubmit: (values: any) => {
            toast.promise(call({ "items": get(values, 'items'), "po": get(purchase_order, 'name') }), {
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(response) {
                    keyInvalidator([PURCHASE_ORDER_TAGS.VIEW, PURCHASE_RECEIPT_TAGS.LIST])
                    return "Items Updated Successfully";
                },
                finally() {
                    setIsOpen(false)
                    formik.resetForm()
                }
            });
        }
    });

    useEffect(() => {
        if (isOpen) {
            formik.setFieldValue('items', purchase_order.items)
            formik.setFieldValue('transaction_date', purchase_order.transaction_date)
            formik.setFieldValue('custom_is_tax_invoice', purchase_order.custom_is_tax_invoice)
        }
    }, [isOpen])

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="rounded-lg min-w-[1000px]">
                <DialogHeader>
                    <DialogTitle>Update Item</DialogTitle>
                    <DialogDescription>
                        Update Item In Purchase Order
                    </DialogDescription>
                </DialogHeader>
                <PoItemsTable parentFormik={formik} />
                <DialogFooter className="flex flex-col gap-3">
                    <Button disabled={loading} onClick={onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={() => { formik.submitForm() }} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    )
}

export default UpdateItemModal