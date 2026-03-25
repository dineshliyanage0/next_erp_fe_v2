import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { UseDisclosureStateProps } from "@/components/hooks/useDisclosureState";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ITEM_MASTER } from "@/consts/methods.consts";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts";
import { customeJsonParser } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

export const EditReorderLevelDialog = ({ disclosure }: { disclosure: UseDisclosureStateProps }) => {
    const location = useLocation();
    const id = decodeURIComponent(location.pathname.replace(/^\/app\/item-master\//, ""));

    const { call, loading } = useFrappePostCall(ITEM_MASTER.UPDATE_RE_ORDER_LEVEL_FOR_A_ITEM)

    const formik = useFormik({
        initialValues: {
            warehouse: "",
            warehouse_reorder_level: "",
            warehouse_reorder_qty: "",
        },
        validationSchema: Yup.object({
            warehouse: Yup.string().required("Warehouse is required"),

            warehouse_reorder_level: Yup.number()
                .typeError("Re-Order Level must be a number")
                .required("Re-Order Level is required")
                .min(0, "Re-Order Level must be greater than or equal to 0"),

            warehouse_reorder_qty: Yup.number()
                .typeError("Re-Order Quantity must be a number")
                .required("Re-Order Quantity is required")
                .min(0, "Re-Order Quantity must be greater than or equal to 0"),
        }),
        onSubmit: (values: any) => {
            toast.promise(call({
                id,
                warehouse: values.warehouse,
                warehouse_reorder_level: values.warehouse_reorder_level,
                warehouse_reorder_qty: values.warehouse_reorder_qty
            }), {
                loading: "Saving",
                error: (error: Error) => {
                    const serverMessages: any = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return htmlSanitizer(message?.message || error.message || "An error occurred");
                },
                success() {
                    disclosure.onClose();
                    formik.resetForm();

                    keyInvalidator([useSwrKey(ITEM_MASTER_TAGS.ITEM_REORDER_LEVELS_LIST, id) as any])
                    return "Re-Order level has been updated successfully.";
                }
            });
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
            return;
        }

        if (disclosure.isOpen && disclosure.state) {
            const { warehouse, warehouse_reorder_level, warehouse_reorder_qty } = disclosure.state;

            formik.setValues({
                warehouse: warehouse || "",
                warehouse_reorder_level: warehouse_reorder_level || "",
                warehouse_reorder_qty: warehouse_reorder_qty || "",
            });
        }
    }, [disclosure.isOpen, JSON.stringify(disclosure.state)]);

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="w-[400px]">
                <DialogHeader>
                    <DialogTitle>Edit Re - Order Level</DialogTitle>
                    <DialogDescription>
                        Edit Re - Order level in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-2">
                    <FormDropDown
                        label="Warehouse"
                        formik={formik}
                        method={ITEM_MASTER.GET_WAREHOUSES_FOR_RE_ORDER_LEVELS}
                        methodBody={{ id }}
                        swrConfig={{ revalidateIfStale: true }}
                        swrKey={useSwrKey(ITEM_MASTER_TAGS.WAREHOUSES_FOR_RE_ORDER, [id]) as any}
                        name="warehouse"
                        isDisabled
                        isRequired
                    />

                    <FormInput
                        formik={formik}
                        type="number"
                        name="warehouse_reorder_level"
                        label="Re-Order Level"
                        isRequired
                    />

                    <FormInput
                        formik={formik}
                        type="number"
                        name="warehouse_reorder_qty"
                        label="Re-Order Quantity"
                        isRequired
                    />

                </div>
                <DialogFooter>
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'destructive'} type="submit">Cancel</Button>
                    <Button variant={'default'} disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    )
}