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

export const SalesRepCollectionReport = () => {
    const [isLoading, setIsLoading] = useState(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const process = (values: any) => {
        setIsLoading(true)
        toast.promise(axios.get(`${url}/api/method/ro_dist.api.report.sales_rep_collection_report.get_sales_rep_collection_report?from=${values.from_date}&to=${values.to_date}`, {
            responseType: "blob",
            withCredentials: true
        }), {
            loading: "Processing...",
            error: (_error: Error) => {
                return "An error occurred";
            },
            success(response: any) {
                const blob = new Blob([response.data], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                })

                const url = URL.createObjectURL(blob)

                const a = document.createElement("a")

                const { from_date, to_date } = values

                a.href = url;
                a.download = `sales_rep_collection_report-${from_date}-${to_date}.xlsx`
                document.body.appendChild(a)
                a.click()
                a.remove()

                URL.revokeObjectURL(url)

                return "Sales Rep Collection Report Downloaded Successfully"
            },
            finally() {
                setIsLoading(false)

            }
        });
    }

    const formik = useFormik({
        initialValues: {
            to_date: moment().format("YYYY-MM-DD"),
        },
        validationSchema: Yup.object({
            to_date: Yup.string().required("To Date is required"),
        }),
        onSubmit: process
    })


    return (
        <>
            <PageHeader enableBackButton title="Sales Rep Collection Report" subtitle="Accounts" />

            <Panel>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        {/* <FormInput
                            isRequired
                            className="w-[250px]"
                            type="date"
                            formik={formik}
                            name="from_date"
                            label="From"
                            placeholder="From"
                        /> */}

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
                        variant="outline">Download</Button>
                </div>
            </Panel>
        </>
    )
}