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
import { REPORTS } from "@/consts/methods.consts"
import { frappeErrorHandler } from "@/utils/utils"
import * as Yup from 'yup';


export const VatDetailReport = () => {
    const [loading, setLoading]: any = useState(false)
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL

    const validationSchema = Yup.object().shape({
        from_date: Yup.string()
            .required('From date is required')
            .test('is-before-to', "The From date must be before the To date.", function (value) {
                const { to_date } = this.parent;
                return moment(value).isSameOrBefore(moment(to_date), 'day');
            }),
        to_date: Yup.string()
            .required('To date is required'),
    });

    const formik = useFormik({
        initialValues: {
            from_date: moment().format('YYYY-MM-DD'),
            to_date: moment().format('YYYY-MM-DD'),
        },
        validationSchema,
        onSubmit: (values: any) => {
            setLoading(true)
            toast.promise(downloadHandler(values), {
                finally() {
                    setLoading(false)
                },
            });
        }
    })

    const downloadHandler = async (values: any) => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${REPORTS.VAT_DETAILS_REPORT}`, values, {
            responseType: "blob",
            withCredentials: true
        }), {
            loading: "Generating...",
            error: (_error: Error) => {
                console.log(_error)
                return frappeErrorHandler(_error);
            },
            success(res: any) {
                const href = URL.createObjectURL(res.data);
                const link = document.createElement('a');
                link.href = href;
                link.setAttribute('download', `vat-details-report.xlsx`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(href);
                return "Report has been downloaded successfully";
            },
            finally() {
                setIsPrinting(false)
            }
        });
    }

    return (
        <>
            <PageHeader enableBackButton title="VAT Details Report" subtitle="Other Financial Reports" />

            <Panel>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <FormInput isRequired className="w-[250px]" type="date" formik={formik} name="from_date" label="From" placeholder="From" />
                        <FormInput isRequired className="w-[250px]" type="date" formik={formik} name="to_date" label="To" placeholder="To" />
                    </div>

                    <Button disabled={loading || isPrinting} onClick={formik.submitForm}
                        variant="outline">Download</Button>
                </div>
            </Panel>
        </>
    )
}