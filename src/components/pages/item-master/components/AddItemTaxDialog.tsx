import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { UseDisclosureStateProps } from "@/components/hooks/useDisclosureState";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { COMMON, ITEM_MASTER } from "@/consts/methods.consts";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts";
import { customeJsonParser } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

export const AddItemTaxDialog = ({ disclosure, id }: { disclosure: UseDisclosureStateProps, id: string }) => {

    const { call, loading } = useFrappePostCall(ITEM_MASTER.ADD_ITEM_TAX)

    const formik = useFormik({
        initialValues: {
            item_tax_template: "",
        },
        validationSchema: Yup.object({
            item_tax_template: Yup.string().required("Item Tax template is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(call({
                id,
                item_tax_template: values.item_tax_template,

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

                    keyInvalidator([useSwrKey(ITEM_MASTER_TAGS.GET_ITEM_TAX_LIST, id) as any])
                    return "Item Tax has been submitted successfully.";
                }
            });
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
            return;
        }

        if (disclosure.isOpen) {

            formik.setValues({
                item_tax_template: "",

            });
        }
    }, [disclosure.isOpen]);

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="w-[400px]">
                <DialogHeader>
                    <DialogTitle>Add Tax Template</DialogTitle>
                    <DialogDescription>
                        Add Tax Template for the Item
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-2">
                    <FormSearchableDropdown
                        isRequired
                        label="Item Tax Template"
                        name="item_tax_template"
                        formik={formik}
                        swrKey={ITEM_MASTER_TAGS.GET_TAX_TEMPLATE_LIST_DD}
                        swrConfig={{ revalidateIfStale: true }}
                        method={COMMON.SEARCH} methodBody={{
                            "doctype": "Item Tax Template",
                            "reference_doctype": "Item Tax",
                            ignore_user_permissions: 0,
                            "page_length": 10
                        }} />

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