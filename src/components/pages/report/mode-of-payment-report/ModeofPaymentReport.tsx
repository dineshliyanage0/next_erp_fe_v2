import FormInput from "@/components/common/form-components/FormInput"
import PageHeader from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import { Button } from "@/components/ui/button"
import { useLocalStorage } from "@uidotdev/usehooks"
import { useFormik } from "formik"
import { get } from "lodash"
import moment from "moment"
import { toast } from "sonner";
import axios from "axios";
import { useState } from "react";
import * as Yup from 'yup';

export const ModeofPaymentReport = () => {
    const [isLoading, setIsLoading] = useState(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const process = (values: any) => {
        setIsLoading(true)
        toast.promise(axios.get(`${url}/api/method/ro_dist.api.report.mode_of_payment_report.print_mode_of_payment_report?from=${values.from_date}&to=${values.to_date}`, {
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
                    <title>Mode of Payment Report</title>
                    </head>
                    <body>
                        <embed src="${url}" width="100%" height="100%" />
                    </body>
                </html>
                `);

                pdfWindow.document.close();
                return "Mode of Payment Report Loaded";
            },
            finally() {
                setIsLoading(false)

            }
        });
    }

    const formik = useFormik({
        initialValues: {
            from_date: moment().format("YYYY-MM-DD"),
            to_date: moment().format("YYYY-MM-DD"),
        },
        validationSchema: Yup.object({
            from_date: Yup.string()
                .required("From Date is required")
                .test(
                    "from_date_before_to_date",
                    "From Date must be less than or equal to To Date",
                    function (value) {
                        const { to_date } = this.parent;
                        return moment(value).isSameOrBefore(moment(to_date));
                    }
                ),
            to_date: Yup.string().required("To Date is required"),
        }),
        onSubmit: process
    })


    return (
        <>
            <PageHeader enableBackButton title="Mode of Payment Report" subtitle="Other Financial Reports" />

            <Panel>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <FormInput
                            isRequired
                            className="w-[250px]"
                            type="date"
                            formik={formik}
                            name="from_date"
                            label="From"
                            placeholder="From"
                        />

                        <FormInput
                            isRequired
                            className="w-[250px]"
                            type="date"
                            formik={formik}
                            name="to_date"
                            label="To"
                            placeholder="To"
                        />
                    </div>

                    <Button disabled={isLoading} onClick={formik.submitForm}
                        variant="outline">Print</Button>
                </div>
            </Panel>
        </>
    )
}