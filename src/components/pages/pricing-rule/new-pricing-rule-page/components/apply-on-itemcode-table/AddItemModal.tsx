import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { COMMON_METHODS, EXPENSES } from "@/consts/methods.consts";
import { useFormik } from "formik";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import * as Yup from "yup";

const AddItemModal = ({ disclosure, onContinueHandler }: any) => {

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            item_code: Yup.string().required("Item Code is required"),
            uom: Yup.string().required("UOM is required")
        }),
        onSubmit: (values: any) => {
            onContinueHandler(values)
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Add Item</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
                    <FormSearchableDropdown
                        isRequired
                        label="Item Code"
                        name="item_code"
                        formik={formik}
                        swrKey={"pricing-rule-items"}
                        swrConfig={{ revalidateIfStale: true }}
                        method={COMMON_METHODS.SEARCH}
                        methodBody={{
                            doctype: "Item",
                            reference_doctype: "Pricing Rule Item Code",
                            limit_page_length: 10,
                            order_by: "name",
                        }}
                    />
                    <FormSearchableDropdown
                        isRequired
                        label="UOM"
                        name="uom"
                        formik={formik}
                        swrKey={"pricing-rule-uom-" + get(formik.values, "item_code")}
                        swrConfig={{ revalidateIfStale: true }}
                        method={COMMON_METHODS.SEARCH}
                        methodBody={{
                            doctype: "UOM",
                            ignore_user_permissions: 0,
                            query: "erpnext.accounts.doctype.pricing_rule.pricing_rule.get_item_uoms",
                            reference_doctype: "Pricing Rule Item Code",
                            filters: JSON.stringify({ "apply_on": "Item Code", "value": get(formik.values, "item_code") }),
                            limit_page_length: 10,
                            order_by: "name",
                        }}
                    />
                </div>
                <DialogFooter className="gap-3">
                    <Button onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button onClick={formik.submitForm} className="flex gap-2" type="submit">
                        Continue
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
}

export default AddItemModal