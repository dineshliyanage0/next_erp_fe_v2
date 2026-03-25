import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { COMMON_METHODS, PRICING_RULE_METHODS } from "@/consts/methods.consts";
import { useFormik } from "formik";
import { get } from "lodash";
import { useEffect } from "react";
import * as Yup from "yup";

const AddItemGroupModal = ({ disclosure, onContinueHandler }: any) => {

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            item_group: Yup.string().required("Item group is required"),
            uom: Yup.string().required("uom is required"),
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
                    <DialogTitle>Add Group</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
                    <FormDropDown
                        isRequired
                        label="Item Group"
                        name="item_group"
                        formik={formik}
                        swrKey="apply-on-item-group-create"
                        swrConfig={{ revalidateIfStale: true }}
                        method={PRICING_RULE_METHODS.ITEM_GROUPS_DD}
                        methodBody={{}} />
                    <FormSearchableDropdown
                        isRequired
                        label="UOM"
                        name="uom"
                        formik={formik}
                        swrKey={"apply-on-item-uom-create" + get(formik.values, "item_group")}
                        swrConfig={{ revalidateIfStale: true }}
                        method={COMMON_METHODS.SEARCH}
                        methodBody={{
                            doctype: "UOM",
                            ignore_user_permissions: 0,
                            query: "erpnext.accounts.doctype.pricing_rule.pricing_rule.get_item_uoms",
                            reference_doctype: "Pricing Rule Item Code",
                            filters: JSON.stringify({ "apply_on": "Item Group", "value": get(formik.values, "item_group") }),
                            limit_page_length: 10,
                            order_by: "name",
                        }}
                    />
                </div>
                <DialogFooter className="gap-3">
                    <Button onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button onClick={formik.submitForm} className="flex gap-2" type="submit">
                        Create
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default AddItemGroupModal