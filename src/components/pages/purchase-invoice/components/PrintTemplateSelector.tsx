import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { PURCHASE_INVOICE, SALES_INVOICE } from "@/consts/methods.consts";
import { printPDF } from "@/utils/utils";
import { useLocalStorage } from "@uidotdev/usehooks";
import clsx from "clsx";
import { get } from "lodash";
import { useState } from "react";

interface PrintTemplateSelectorProps {
    disclosure: UseDisclosureProps,
    id: string
}

const PrintTemplateSelector = ({ disclosure, id }: PrintTemplateSelectorProps) => {
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const [storeValue] = useLocalStorage('organization_details', '')

    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL
    
    const onInvoice = () => {
        printPDF({
            data: { id },
            disclosure,
            setLoading: setIsPrinting,
            successMsg: "Purchase invoice generated successfully",
            url: `${url}/api/method/${PURCHASE_INVOICE.PRINT}`
        })
    }

    const onTaxInvoice = () => {
        printPDF({
            data: { id },
            disclosure,
            setLoading: setIsPrinting,
            successMsg: "Purchase invoice (Tax) generated successfully",
            url: `${url}/api/method/${PURCHASE_INVOICE.TAX_PRINT}`
        })
    }

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen} modal>
            <DialogContent className="w-[400px]">
                <DialogHeader>
                    <DialogTitle>Choose Print Template</DialogTitle>
                    <DialogDescription>
                        Choose a print template to generate purchase invoice
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 mt-3 grid-cols-1">
                    <div onClick={onInvoice} className={clsx("border text-center font-semibold bg-gray-50 rounded-md p-4 hover:bg-gray-100 transition-all cursor-pointer", isPrinting && "!pointer-events-none opacity-50 !bg-gray-100")}>
                        Purchase Invoice
                    </div>
                    <div onClick={onTaxInvoice} className={clsx("border text-center font-semibold bg-gray-50 rounded-md p-4 hover:bg-gray-100 transition-all cursor-pointer", isPrinting && "!pointer-events-none !bg-gray-100 opacity-50")}>
                        Purchase Invoice (Tax)
                    </div>
                </div>
            </DialogContent>
        </Dialog>

    );
};

export default PrintTemplateSelector;