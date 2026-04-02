import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { COMMON } from "@/consts/methods.consts";
import { WAREHOUSE_TAG } from "@/consts/tag.consts";
import { frappeErrorHandlerV2 } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";


const NewWarehouseModal = ({ disclosure }: { disclosure: UseDisclosureProps }) => {

    const { createDoc, loading } = useFrappeCreateDoc()

    const formik = useFormik({
        initialValues: {
            warehouse_name: "",
        },
        validationSchema: Yup.object({
            warehouse_name: Yup.string().required("Warehouse name is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc('Warehouse', values), {
                loading: "Saving",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success() {
                    disclosure.onClose();
                    formik.resetForm();

                    keyInvalidator([WAREHOUSE_TAG.WAREHOUSE_LIST])
                    return "Warehouse has been created successfully.";
                }
            });
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
            return;
        }
    }, [disclosure.isOpen]);

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="w-[400px]">
                <DialogHeader>
                    <DialogTitle>New Warehouse</DialogTitle>
                    <DialogDescription>
                        Create a new warehouse in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-2">
                    <FormInput
                        isRequired
                        label="Warehouse Name"
                        name="warehouse_name"
                        formik={formik}
                    />
                    <FormSearchableDropdown
                        isRequired
                        label="Warehouse Type"
                        name="warehouse_type"
                        formik={formik}
                        method={COMMON.SEARCH}
                        methodBody={{
                            doctype: 'Warehouse Type',
                            reference_doctype: 'Warehouse',
                            page_length: 10
                        }}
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

export default NewWarehouseModal