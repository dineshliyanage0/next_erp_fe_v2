import FormDatePicker from "@/components/common/form-components/FormDatePicker";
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
import { useLocalStorage } from "@uidotdev/usehooks";
import axios from "axios";
import { useFormik } from "formik";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import moment from "moment";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

interface ReceivablesStatementProcessDialogProps {
    customer: string
}

const ReceivablesStatementProcessDialog = ({ disclosure, data }: { disclosure: UseDisclosureProps, data: ReceivablesStatementProcessDialogProps }) => {

    const [isLoading, setIsLoading] = useState(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const process = (values: any) => {
        setIsLoading(true)
        toast.promise(axios.get(`${url}/api/method/nexterp_v2.api.customer.print_ar_statement?id=${data.customer}&from=${values.from}&to=${values.to}&based_on=${values.based_on}`, {
            responseType: "blob",
            withCredentials: true
        }), {
            loading: "Processing...",
            error: (_error: Error) => {
                return "An error occurred";
            },
            success(response: any) {
                const url = URL.createObjectURL(response.data);
                const windowFeatures = 'width=1000,height=800,left=200,top=200,scrollbars=yes,resizable=yes';

                const pdfWindow: any = window.open('', '_blank', windowFeatures);

                pdfWindow.document.write(`
                <html>
                    <head>
                    <title>Receivables Statement</title>
                    </head>
                    <body>
                        <embed src="${url}" width="100%" height="100%" />
                    </body>
                </html>
                `);

                pdfWindow.document.close();
                return "Receivables Statement Loaded";
            },
            finally() {
                setIsLoading(false)
                disclosure.onClose()
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            from: new Date(),
            to: new Date(),
            based_on: "Due Date"
        },
        validationSchema: Yup.object({
            from: Yup.string().required("From Date is required"),
            to: Yup.string().required("To Date is required"),
            based_on: Yup.string().required("Based On is required"),
        }),
        onSubmit: process
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[420px]">
                <DialogHeader>
                    <DialogTitle>Customer Receviables Statement</DialogTitle>
                    <DialogDescription>
                        please select the from and to dates to process the statement
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">
                    <FormDatePicker
                        isRequired
                        label="From"
                        formik={formik}
                        name="from"
                    />

                    <FormDatePicker
                        isRequired
                        label="To"
                        formik={formik}
                        name="to"
                    />

                    <FormDropDown
                        isRequired
                        label="Based On"
                        formik={formik}
                        options={basedOnOptions}
                        name="based_on"
                    />

                </div>
                <DialogFooter className="gap-2">
                    <Button disabled={isLoading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={isLoading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {isLoading && <LoaderIcon className="animate-spin" />}
                        Process
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default ReceivablesStatementProcessDialog;

const basedOnOptions = [
    { label: "Due Date", value: "Due Date" },
    { label: "Posting Date", value: "Posting Date" },
]