import FormCheckBox from "@/components/common/form-components/FormCheckBox";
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
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

interface PrintReportDialogProps {
    disclosure: UseDisclosureProps;
    date: any;
    reportData: Array<{
        item_code: string;
        item_name: string;

    }>;
}

const PrintReportDialog = ({ disclosure, reportData, date }: PrintReportDialogProps) => {

    const [isLoading, setIsLoading] = useState(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')
    // const url = "http://127.0.0.1:8000/"

    const process = (values: any) => {
        setIsLoading(true)
        toast.promise(axios.get(`${url}/api/method/ro_dist.api.report.stock_reports.print_fuel_stock_balance_report`, {
            params: { ...values, date },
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
                    <title>Fuel Stock Balance</title>
                    </head>
                    <body>
                        <embed src="${url}" width="100%" height="100%" />
                    </body>
                </html>
                `);

                pdfWindow.document.close();
                return "Fuel Stock Balance Loaded";
            },
            finally() {
                setIsLoading(false)
                disclosure.onClose()
            }
        });
    }

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            ...reportData?.reduce((acc: any, item: any) => {
                acc[item.item_code] = true;
                return acc;
            }, {}),
        },
        validationSchema: Yup.object({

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
                    <DialogTitle>Fuel Stock Balance</DialogTitle>
                    <DialogDescription>
                        Select the items you want to include in the pdf
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">

                    {reportData?.map((item: any) => (
                        <FormCheckBox
                            key={item.item_code}
                            label={item.item_name}
                            name={item.item_code}
                            formik={formik}
                        />
                    ))}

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

export default PrintReportDialog;