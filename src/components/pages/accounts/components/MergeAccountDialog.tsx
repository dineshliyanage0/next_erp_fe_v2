import FormDropDown from "@/components/common/form-components/FormDropDown";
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

interface MergeAccountDialogProps {
    disclosure: UseDisclosureProps;
    oldAccount: string
}

const MergeAccountDialog = ({ disclosure, oldAccount }: MergeAccountDialogProps) => {
    const navigate = useNavigate()
    const { hideLoading, showLoading } = useLoading();

    const { call, loading } = useFrappePostCall(ACCOUNT.MERGE_ACCOUNT, {
        invalidateKeys: [ACCOUNTS_TAG.GET_ACCOUNT_TREE, ACCOUNTS_TAG.ACCOUNT_LIST_DD]
    })

    const create = (values: any) => {
        showLoading();
        toast.promise(call({ new: values.account, old: oldAccount }), {
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return err_msg?.message || "An error occurred";
            },
            success() {
                navigate('/app/accounts')
                return 'Successfully merged'

            },
            finally() {
                disclosure.onClose()
                formik.resetForm()
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            account: Yup.string()
                .required("Account is required"),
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
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Merge Account</DialogTitle>
                        <DialogDescription>
                            Merge {oldAccount} with a account
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1">

                        <FormDropDown
                            isDisabled={loading}
                            isRequired
                            label="Account"
                            name="account"
                            formik={formik}
                            method={ACCOUNT.GET_ACCOUNT_LIST_DD}
                            swrKey={ACCOUNTS_TAG.ACCOUNT_LIST_DD}
                            methodBody={{}}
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

export default MergeAccountDialog;
