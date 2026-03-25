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
import { COOP_REPORTS_V3 } from "@/consts/methods.consts";
import { COOP_REPORT_V3_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { LoaderIcon } from "lucide-react";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const fieldVisibility: Record<string, string[]> = {
    end_time: ["F-9B", "F-14A", "F-21C", "F-20", "F-16B", "F-15", "F-CS"],
    start_time: ["F-9B", "F-14A", "F-21C", "F-20", "F-16B", "F-15", "F-CS"],
    start_date: [],
    initial_report: ["F-9B", "F-15", "F-16B", "F-21C"],
    report_category: ["F-15", "F-16B", "F-17"],
    report_date: ["F-9B", "F-14A", "F-20", "F-21C", "F-15", "F-CS", "F-16B", "F-17"]
};

const GenerateNewReportDialog = ({ disclosure, report }: { disclosure: UseDisclosureProps, report: string }) => {
    const navigate = useNavigate()
    const { call: createDoc, loading } = useFrappePostCall(COOP_REPORTS_V3.CREATE)

    const create = (values: any) => {
        toast.promise(createDoc({ ...values, report_type: report }), {
            loading: "Creating...",
            error: (error: Error) => {
                const err_msg = error?._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                keyInvalidator([COOP_REPORT_V3_TAGS.GET_FORM_REPORT_LIST])
                disclosure.onClose();
                formik.resetForm();

                navigate(`/app/report/coop-report-v3/${report}/${res?.message?.name}`)

                return "Report created successfully";
            }
        });
    }

    const validationSchema = Yup.object({

        ...(fieldVisibility.end_time.includes(report) && {
            end_time: Yup
                .string()
                .required('End time is required')
        }),

        ...(fieldVisibility.start_time.includes(report) && {
            start_time: Yup
                .string()
                .required('Start time is required')
        }),

        ...(fieldVisibility.report_date.includes(report) && {
            report_date: Yup
                .string()
                .required('Report date is required')
        }),

        ...(fieldVisibility.initial_report.includes(report) && {
            initial_report: Yup
                .string()
                .required('Initial report is required')
        }),
    });

    const formik = useFormik({
        initialValues: {
            report_date: moment().format('YYYY-MM-DD'),
            start_date: moment().format('YYYY-MM-DD'),
            start_time: moment().startOf('day').format('HH:mm'),  // 12:00 AM
            end_time: moment().endOf('day').format('HH:mm'),
            initial_report: 0,
            report_category: 'Fuel'
        },
        validationSchema: validationSchema,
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

                    {fieldVisibility.start_time.includes(report) && (
                        <FormInput
                            name="start_time"
                            isRequired
                            type="time"
                            formik={formik}
                            label="Start Time"
                        />
                    )}

                    {fieldVisibility.end_time.includes(report) && (
                        <FormInput
                            name="end_time"
                            isRequired
                            type="time"
                            formik={formik}
                            label="End Time"
                        />
                    )}

                    {fieldVisibility.report_date.includes(report) && (
                        <FormInput
                            isRequired
                            type="date"
                            name="report_date"
                            formik={formik}
                            label="Report Date"
                        />
                    )}

                    {fieldVisibility.initial_report.includes(report) && (
                        <FormDropDown
                            name="initial_report"
                            isRequired
                            formik={formik}
                            options={[
                                {
                                    "value": 1,
                                    "label": "Yes"
                                },
                                {
                                    "value": 0,
                                    "label": "No"
                                }
                            ]}
                            label="Initial Report"
                        />
                    )}
                    {fieldVisibility.report_category.includes(report) && (<FormDropDown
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
                        label="Report Category" />
                    )}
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
