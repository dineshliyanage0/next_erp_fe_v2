import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import { htmlSanitizer } from "@/components/libs/libs";
import { GL_DETERMINATION } from "@/consts/methods.consts";
import FormInput from "@/components/common/form-components/FormInput";
import { GL_ACCOUNT_DETERMINATION_TAGS } from "@/consts/tag.consts";
import FormDropDown from "@/components/common/form-components/FormDropDown";

const CreateGLAccountDeterminationDialog = ({ disclosure, id, type }: any) => {
    const { createDoc, loading } = useFrappeCreateDoc({ invalidateKeys: [] })

    const formik = useFormik({
        initialValues: {
            type: type,
            target: id
        },
        validationSchema: Yup.object({
            type: Yup.string()
                .required("Type is required"),
            target: Yup.string()
                .required("Target is required"),
            income_account: Yup.string()
                .required("Income account is required"),
            expense_account: Yup.string()
                .required("Expense Account is required"),
            stock_account: Yup.string()
                .required("Stock account is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(createDoc("GL Account Determination", values), {
                loading: "Creating...",
                error: (error: Error) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    disclosure.onClose();
                    formik.resetForm();
                    keyInvalidator([
                        GL_ACCOUNT_DETERMINATION_TAGS.GET_ITEM_GL_DETERMINATION_LIST,
                        GL_ACCOUNT_DETERMINATION_TAGS.GET_ITEM_GROUP_GL_DETERMINATION_LIST
                    ])
                    return "GL Account Determination created successfully";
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
            <DialogContent className="rounded-lg">
                <DialogHeader>
                    <DialogTitle>Create GL Account Determination </DialogTitle>
                    <DialogDescription>
                        Create a GL account determination in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-3 py-4 max-h-[60vh] overflow-y-auto">

                    <FormInput
                        isDisabled={true}
                        label="Type"
                        name="type"
                        formik={formik}
                        isRequired
                    />

                    <FormDropDown
                        isRequired
                        label="Income Account"
                        name="income_account"
                        method={GL_DETERMINATION.GET_ACCOUNTS_LIST}
                        swrKey={GL_ACCOUNT_DETERMINATION_TAGS.GET_ACCOUNT_LIST_DD}
                        formik={formik}
                    />

                    <FormDropDown
                        isRequired
                        label="Expense Account"
                        name="expense_account"
                        method={GL_DETERMINATION.GET_ACCOUNTS_LIST}
                        swrKey={GL_ACCOUNT_DETERMINATION_TAGS.GET_ACCOUNT_LIST_DD}
                        formik={formik}
                    />

                    <FormDropDown
                        isRequired
                        label="Stock Account"
                        name="stock_account"
                        method={GL_DETERMINATION.GET_ACCOUNTS_LIST}
                        swrKey={GL_ACCOUNT_DETERMINATION_TAGS.GET_ACCOUNT_LIST_DD}
                        formik={formik}
                    />

                </div>

                <DialogFooter className="flex flex-col gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Create
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    );
};

export default CreateGLAccountDeterminationDialog;
