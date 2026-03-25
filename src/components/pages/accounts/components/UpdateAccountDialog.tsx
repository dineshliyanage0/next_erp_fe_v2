import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { ACCOUNT } from "@/consts/methods.consts";
import { ACCOUNTS_TAG } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { useLoading } from "@/components/hooks/useLoading";
import FormInput from "@/components/common/form-components/FormInput";
import { useSwrKey } from "@/components/hooks/useSwrKey";

interface UpdateAccountDialogProps {
    disclosure: UseDisclosureProps;
    name: string;
    account_number: any;
    account_name: any
}

const UpdateAccountDialog = ({ disclosure, name, account_number, account_name }: UpdateAccountDialogProps) => {
    const navigate = useNavigate()
    const { hideLoading, showLoading } = useLoading();

    const { call, loading } = useFrappePostCall(ACCOUNT.UPDATE_ACCOUNT, {
        invalidateKeys: [
            ACCOUNTS_TAG.GET_ACCOUNT_TREE,
            ACCOUNTS_TAG.ACCOUNT_LIST_DD,
            useSwrKey(ACCOUNTS_TAG.VIEW_ACCOUNT, account_name) as any
        ]
    })

    const create = (values: any) => {
        showLoading();
        toast.promise(call({
            name: name,
            account_number: values.account_number,
            account_name: values.account_name
        }), {
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success(res: any) {
                navigate(`/app/accounts/${res.message}`)
                return 'The account has been successfully updated.'

            },
            finally() {
                disclosure.onClose()
                formik.resetForm()
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {
            account_name: account_name,
            account_number: account_number
        },
        enableReinitialize: true,
        validationSchema: Yup.object({
            account_name: Yup.string()
                .required("Account name is required"),
        }),
        onSubmit: create
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <>

            <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
                <DialogContent onOpenAutoFocus={(event) => event.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle>Update Account</DialogTitle>
                        <DialogDescription>
                            Update {name}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-3">

                        <FormInput
                            isDisabled={loading}
                            isRequired
                            label="Account Name"
                            name="account_name"
                            formik={formik}
                            autoFocus={false}
                        />

                        <FormInput
                            isDisabled={loading}
                            label="Account Number"
                            name="account_number"
                            formik={formik}
                        />

                    </div>
                    <DialogFooter>
                        <Button disabled={loading} onClick={disclosure.onClose} variant={'destructive'} type="submit">Cancel</Button>
                        <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                            {loading && <LoaderIcon className="animate-spin" />}
                            Save
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default UpdateAccountDialog;
