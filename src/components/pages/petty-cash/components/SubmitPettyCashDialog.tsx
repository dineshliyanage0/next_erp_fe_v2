import FormDropDown from "@/components/common/form-components/FormDropDown";
import {UseDisclosureProps} from "@/components/hooks/useDisclosure";
import {Button} from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import {useFormik} from "formik";
import * as Yup from "yup";
import {FC} from "react";
import {PETTY_CASH} from "@/consts/methods.consts.ts";
import {useFrappeUpdateDoc} from "frappe-react-hooks";
import {PETTY_CASH_TAGS, SHIFT_TAG} from "@/consts/tag.consts.ts";
import {useParams} from "react-router-dom";
import {customeJsonParser} from "@/utils/utils.ts";
import {toast} from "sonner";
import {get} from "lodash";
import {LoaderIcon} from "lucide-react";

interface IProps {
    disclosure: UseDisclosureProps
}

const SubmitPettyCashDialog: FC<IProps> = ({disclosure}) => {
    const {id}: any = useParams()
    const swrKey = SHIFT_TAG.SHIFT
    const {
        updateDoc,
        loading
    } = useFrappeUpdateDoc({invalidateKeys: [PETTY_CASH_TAGS.VIEW, PETTY_CASH_TAGS.LIST, swrKey]})

    const create = (values: any) => {
        toast.promise(updateDoc("Petty Cash Record", id, {
            docstatus: 1,
            expense_account_head: values.expense_account_head
        }), {
            loading: 'Saving...',
            error: (error: any) => {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage, '')
                return message?.message || error.message || "An error occurred";
            },
            success(_response) {
                return "Petty cash been submitted successfully.";
            },
            finally() {
                disclosure.onClose()
            },
        });
    }

    const formik = useFormik({
        initialValues: {} as any,
        validationSchema: Yup.object({
            expense_account_head: Yup.string().required("Expense Account Head is required")
        }),
        onSubmit: create
    })

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Submit Petty Cash</DialogTitle>
                    <DialogDescription>
                        Submit petty cash in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 py-4">
                    <FormDropDown name="expense_account_head" label="Expense Account Head" isRequired formik={formik}
                                  method={PETTY_CASH.GET_EXPENSE_ACCOUNT_LIST}/>
                </div>
                <DialogFooter className="gap-3">
                    <Button onClick={disclosure.onClose} variant={'secondary'}
                            type="submit">Cancel</Button>
                    <Button onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin"/>}
                        Submit
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default SubmitPettyCashDialog;