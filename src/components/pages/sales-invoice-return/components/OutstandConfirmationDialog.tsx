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
import { SALES_INVOICE } from "@/consts/methods.consts.ts";
import { SALES_INVOICE_TAG } from "@/consts/tag.consts";
import { customeJsonParser } from "@/utils/utils.ts";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { FC } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

interface IProps {
    disclosure: UseDisclosureProps
    outstandAmount: string
}

const OutstandConfirmationDialog: FC<IProps> = ({disclosure, outstandAmount}) => {
    const {id} = useParams()

    const {call} = useFrappePostCall(SALES_INVOICE.MAKE_PAYMENT_ON_ACCOUNT)

    const onSaveHandler = () => {

            toast.promise(call({id}), {
                loading: 'Updating...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return message?.message || error.message || "An error occurred";
                },
                success(_response) {
                    disclosure.onClose()
                    keyInvalidator(['sales-invoice-view' + id,'sales-invoice-payments' + id,SALES_INVOICE_TAG.LIST])
                    return "Outstanding amount has been allocated to the pumper";
                }
            });
    }

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[420px]" onInteractOutside={(event) => event.preventDefault()}>
                <DialogHeader>
                    <DialogTitle>Confirmation</DialogTitle>
                    <DialogDescription>
                        
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-3">
                    <span>There is an outstanding amount of Rs {outstandAmount}. Does it need to be allocated to the pumper?</span>
                </div>
                <DialogFooter className="gap-1">
                    <Button onClick={disclosure.onClose} variant={'secondary'}
                            type="submit">No</Button>
                    <Button onClick={onSaveHandler} className="flex gap-2" type="submit">
                        {/*{loading && <LoaderIcon className="animate-spin"/>}*/}
                        Yes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

const outstandingAllocationOptions = [
    {label: 'Yes', value: "Yes"},
    {label: 'No', value: "No"},
]

export default OutstandConfirmationDialog;