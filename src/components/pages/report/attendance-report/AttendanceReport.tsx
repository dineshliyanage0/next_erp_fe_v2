import FormInput from "@/components/common/form-components/FormInput"
import MessageBox from "@/components/common/message-box/MessageBox"
import PageHeader from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import { Button } from "@/components/ui/button"
import { REPORTS } from "@/consts/methods.consts"
import { frappeErrorHandler } from "@/utils/utils"
import { useLocalStorage } from "@uidotdev/usehooks"
import axios from "axios"
import { useFormik } from "formik"
import { get } from "lodash"
import moment from "moment"
import { useState } from "react"
import { toast } from "sonner"
import * as Yup from "yup"

const today = moment().format("YYYY-MM-DD");

const AttendanceReport = () => {
    const [isPrinting, setIsPrinting] = useState<boolean>(false)
    const [storeValue] = useLocalStorage('organization_details', '')
    const [loading, setLoading]: any = useState(false)

    const url = "http://127.0.0.1:8000"
    // const url = get(storeValue, 'url', '')

    const formik = useFormik({
        initialValues: {
            from: today,
            to: today
        },
        validationSchema: Yup.object({
            from: Yup.string()
                .required('From date is required')
                .test('is-before-to', "The From date must be before the To date.", function (value) {
                    const { to } = this.parent;
                    return moment(value).isSameOrBefore(moment(to), 'day');
                }),
            to: Yup.string()
                .required('To date is required'),
        }),
        onSubmit: (values: any) => {
            setLoading(true)
            toast.promise(downloadHandler(values), {
                finally() {
                    setLoading(false)
                },
            });
        }
    })

    const fromDate = get(formik, 'values.from')
    const to = get(formik, 'values.to')

    const downloadHandler = async (values: any) => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${REPORTS.EXPORT_ATTENDANCE_SHEET}`, values, {
            responseType: "blob",
            withCredentials: true
        }), {
            loading: "Generating...",
            error: (_error: Error) => {
                console.log(_error)
                return frappeErrorHandler(_error);
            },
            success(res: any) {
                if (res) {
                    const href = URL.createObjectURL(res.data);
                    const link = document.createElement('a');
                    link.href = href;
                    link.setAttribute('download', `attendance-report-${fromDate}-${to}.xlsx`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(href);
                }
                return "Attendance Report has been downloaded successfully."
            },
            finally() {
                setIsPrinting(false)
            }
        });
    }

    return (
        <div>
            <PageHeader enableBackButton title="Attendance Report" subtitle="Reports" />
            <MessageBox type="message">
                <p>Please set the date range to download the report</p>
            </MessageBox>

            <Panel>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <FormInput isRequired className="w-[250px]" type="date" formik={formik} name="from" label="From" placeholder="From" />
                        <FormInput isRequired className="w-[250px]" type="date" formik={formik} name="to" label="To" placeholder="To" />
                    </div>

                    <Button disabled={!formik.values?.from || !formik.values?.to || loading || isPrinting} onClick={formik.submitForm}
                        variant="outline">Download</Button>
                </div>
            </Panel>
        </div>
    )
}

export default AttendanceReport