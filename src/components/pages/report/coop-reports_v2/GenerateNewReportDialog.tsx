import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { COOP_REPORTS, COOP_REPORTS_V2 } from "@/consts/methods.consts";
import { COOP_REPORT_TAGS, COOP_REPORT_V2_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc, useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const GenerateNewReportDialog = ({ disclosure, report }: { disclosure: UseDisclosureProps, report: string }) => {
    const navigate = useNavigate()

    const { call: createDoc, loading } = useFrappePostCall(COOP_REPORTS_V2.CREATE)

    const create = (values: any) => {
        toast.promise(createDoc({ ...values, report_type: report }), {
            loading: "Creating...",
            error: (error: Error) => {
                const err_msg = error?._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                keyInvalidator([COOP_REPORT_V2_TAGS.GET_FORM_REPORT_LIST])
                disclosure.onClose();
                formik.resetForm();

                navigate(`/app/report/coop-report-v2/${report}/${res?.message?.name}`)

                return "Report created successfully";
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            report_date: moment().format('YYYY-MM-DD')
        },
        validationSchema: Yup.object({
            floor_stock_reconciliation: Yup.string().required('Start Reconciliation is required'),
        }),
        onSubmit: create
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Create New {report} Report</DialogTitle>
                    <DialogDescription>
                        Create new {report} report in the system
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">
                    <FormDropDown
                        name="floor_stock_reconciliation"
                        isRequired
                        formik={formik}
                        method={COOP_REPORTS.GET_RECONCILIATION_LIST_FOR_DD}
                        swrKey="get-rec-list-for-dd"
                        swrConfig={{
                            revalidateIfStale: true
                        }}
                        label="Start Reconciliation" />

                    <FormDropDown
                        name="ceiling_stock_reconciliation"
                        formik={formik}
                        method={COOP_REPORTS.GET_RECONCILIATION_LIST_FOR_DD}
                        swrKey="get-rec-list-for-dd"
                        swrConfig={{
                            revalidateIfStale: true
                        }}
                        label="End Reconciliation" />

                    <FormDropDown
                        name="report_category"
                        isRequired
                        formik={formik}
                        options={[
                            {
                                "value": "Fuel",
                                "label": "Fuel"
                            },
                            {
                                "value": "Other",
                                "label": "Other"
                            }
                        ]}
                        swrKey="get-rec-list-for-dd"
                        swrConfig={{
                            revalidateIfStale: true
                        }}
                        label="Report Category" />

                    <FormInput type="date" name="report_date" formik={formik} label="Report Date" />
                </div>

                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'} type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Create
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default GenerateNewReportDialog;