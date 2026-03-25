import { UseDisclosureProps } from "@/components/hooks/useDisclosure"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { COMMON } from "@/consts/methods.consts"
import { printPDF } from "@/utils/utils"
import { useLocalStorage } from "@uidotdev/usehooks"
import clsx from "clsx"
import { useFrappeGetCall, useFrappeGetDocList } from "frappe-react-hooks"
import { get } from "lodash"
import { useState } from "react"
import { useParams } from "react-router-dom"

const SalesOrderPrintTemplateSelector = ({ disclosure }: { disclosure: UseDisclosureProps }) => {
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const { data, isLoading } = useFrappeGetCall(COMMON.GET_PRINT_TEMPLATES, { filters: [["comapny"]] })
    const { id } = useParams()

    // const url = get(storeValue, 'url', '')
    const url = "http://fms-1.localhost:8000"

    const onInvoice = () => {
        printPDF({
            data: { id },
            disclosure,
            setLoading: setIsPrinting,
            successMsg: "Sales invoice generated successfully",
            url: `${url}/api/method/${SALES_INVOICE.PRINT_INVOICE}`
        })
    }

    const onTaxInvoice = () => {
        printPDF({
            data: { id },
            disclosure,
            setLoading: setIsPrinting,
            successMsg: "Tax invoice generated successfully",
            url: `${url}/api/method/${SALES_INVOICE.PRINT_TAX_INVOICE}`
        })
    }

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen} modal>
            <DialogContent className="w-[400px]">
                <DialogHeader>
                    <DialogTitle>Choose Print Template</DialogTitle>
                    <DialogDescription>
                        Choose a print template to generate sales order
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 mt-3 grid-cols-1">
                    <div onClick={onInvoice} className={clsx("border text-center font-semibold bg-gray-50 rounded-md p-4 hover:bg-gray-100 transition-all cursor-pointer", isPrinting && "!pointer-events-none opacity-50 !bg-gray-100")}>
                        Sales Invoice
                    </div>
                    <div onClick={onTaxInvoice} className={clsx("border text-center font-semibold bg-gray-50 rounded-md p-4 hover:bg-gray-100 transition-all cursor-pointer", isPrinting && "!pointer-events-none !bg-gray-100 opacity-50")}>
                        Tax Invoice
                    </div>
                </div>
            </DialogContent>
        </Dialog>

    );
}