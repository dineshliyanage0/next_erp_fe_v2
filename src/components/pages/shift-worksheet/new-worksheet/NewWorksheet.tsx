import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import FormTextArea from "@/components/common/form-components/FormTextArea"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/Alert"
import { Button } from "@/components/ui/button"
import { COMMON, COMMON_METHODS, WORKSHEET } from "@/consts/methods.consts"
import { WORKSHEET_TAG } from "@/consts/tag.consts"
import { customeJsonParser } from "@/utils/utils"
import { useFormik } from "formik"
import { keyInvalidator, useFrappeCreateDoc, useFrappePostCall } from "frappe-react-hooks"
import { get, isArray, size } from "lodash"
import { AlertCircle, Loader2, Plus } from "lucide-react"
import { useEffect, useMemo } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from 'yup'
import PumpAssignmentsTable from "./components/PumpAssignmentsTable"
import WorksheetLinesTable from "./components/WorksheetLinesTable"
import { Input } from "@/components/ui/input"
import OtherSalesLinesTable from "./components/OtherSalesLinesTable"

const NewWorksheet = () => {

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const shift = searchParams.get("shift")

    const { createDoc, loading: saving } = useFrappeCreateDoc()
    const { call: getCustomerName, loading: customerNameLoading } = useFrappePostCall(WORKSHEET.GET_CUSTOMER_NAME_BY_ID)
    const { call: getPumpLine, loading: pumpLineLoading } = useFrappePostCall(WORKSHEET.GET_PUMP_LINE_DETAILS)
    const { call: getPumpLastReading, loading: pumpReading } = useFrappePostCall(WORKSHEET.GET_PUMP_LAST_READING)

    const formik = useFormik({
        initialValues: { shift_date: new Date() },
        validationSchema: Yup.object({
            pumper: Yup.string().required("Pumper is required"),
            posting_date: Yup.string().required("Posting date is required"),
        }),
        onSubmit: (values) => {

            if (!(isArray(get(values, 'worksheet_pump_assignment')) && size(get(values, 'worksheet_pump_assignment', [])) > 0)) {
                toast.warning('Please assign at least one pump')
                return
            }

            toast.promise(createDoc('Shift Worksheet', { ...values, shift }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return message?.message || error.message || "An error occurred";
                },
                success(response) {
                    navigate(`/app/shift-worksheet/${get(response, 'name')}`, { replace: true })
                    keyInvalidator([WORKSHEET_TAG.SHIFT_WS_LIST, WORKSHEET_TAG.LIST])
                    return "Worksheet has been created successfully.";
                },
                finally() {
                    return
                },
            });
        }
    });

    const postingDate = get(formik, 'values.posting_date')


    const worksheetLineFormik = useFormik({
        initialValues: {
            "type": "",
            "remarks": ""
        },
        validationSchema: Yup.object({
            type: Yup.string().required("Type is required"),
            customer: Yup.string().required("Customer is required"),
            total: Yup.number().required("Total is required"),
        }),
        onSubmit: async (values: any) => {

            try {
                const customerNameDetails = await getCustomerName({
                    id: get(values, 'customer'),
                })
                const customerName = get(customerNameDetails, 'message', '')
                const lines: any = get(formik.values, 'shift_worksheet_lines', [])
                formik.setFieldValue('shift_worksheet_lines', [...lines, { ...values, customer_name: customerName }])
                worksheetLineFormik.resetForm()

            } catch (error: any) {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], 'An error occurred')
                toast.error(get(message, 'message', ''))
            }
        }
    });

    const pumpAssignmentFormik = useFormik({
        initialValues: {
        },
        validationSchema: Yup.object({
            pump: Yup.string().required("Pump is required"),
            in_reading: Yup.number()
                .required("In reading is required"),
            out_reading: Yup.number()
                .required("Out reading is required")
                .test(
                    "is-greater",
                    "Out reading must be greater than In reading",
                    function (value) {
                        return value > this.parent.in_reading;
                    }
                ),
        }),
        onSubmit: async (values: any) => {

            if (!postingDate) {
                toast.warning('Please select the posting date')
                return
            }

            const currentTableData = get(formik.values, 'worksheet_pump_assignment', [])
            const isExists = currentTableData.some((row: any) => row.pump === values.pump);

            if (isExists) {
                toast.warning("Pump already exists in the assignment!");
                return
            }

            try {
                let lineDetails = await getPumpLine({ ...values, "posting_date": postingDate })
                lineDetails = get(lineDetails, 'message', '')
                const lines: any = get(formik.values, 'worksheet_pump_assignment', [])
                formik.setFieldValue('worksheet_pump_assignment', [
                    {
                        ...lineDetails,
                        "in_reading": values?.in_reading,
                        "out_reading": values?.out_reading
                    },
                    ...lines
                ]
                )
                pumpAssignmentFormik.resetForm()

            } catch (error: any) {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], 'An error occurred')
                toast.error(get(message, 'message', ''))
            }
        }
    });

    const pump = get(pumpAssignmentFormik, 'values.pump')

    const onChangePump = () => {
        getPumpLastReading({ posting_date: postingDate, pump }).then((res: any) => {
            const current_reading = get(res, 'message')
            pumpAssignmentFormik.setFieldValue('in_reading', current_reading)

        })
    }

    useEffect(() => {
        if (pump) onChangePump()
    }, [pump])

    useEffect(() => {
        formik.setFieldValue('worksheet_pump_assignment', [])
        formik.setFieldValue('other_sales', [])
    }, [postingDate])

    const worksheetTotal = useMemo(() => {
        const lines = get(formik.values, 'shift_worksheet_lines', []);
        return lines.reduce((acc: number, cur: any) => acc + (+cur.total || 0), 0);
    }, [JSON.stringify(get(formik.values, 'shift_worksheet_lines', []))]);

    const pumpTotal = useMemo(() => {
        const lines = get(formik.values, 'worksheet_pump_assignment', []);
        return lines.reduce((acc: number, cur: any) => acc + (+cur.line_total || 0), 0);
    }, [JSON.stringify(get(formik.values, 'worksheet_pump_assignment', []))]);

    const otherSalesTotal = useMemo(() => {
        const lines = get(formik.values, 'other_sales', []);
        return lines.reduce((acc: number, cur: any) => acc + (+cur.line_total || 0), 0);
    }, [JSON.stringify(get(formik.values, 'other_sales', []))]);

    const difference = (pumpTotal + otherSalesTotal) - worksheetTotal;

    const formattedDifference = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "LKR",
    }).format(
        difference || 0
    );

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isLoading: saving,
            buttonVariant: 'default'
        },
        {
            text: "Cancel",
            isDisabled: saving,
            onClick: () => {
                formik.resetForm()
                worksheetLineFormik.resetForm()
                pumpAssignmentFormik.resetForm()
            },
            buttonVariant: 'destructive'
        }
    ]

    return (
        <>
            <PageHeader enableBackButton title="Worksheet" subtitle="Shift"
                actions={pageActions} />
            {
                !postingDate && alertMarkUp
            }

            <div className="grid grid-cols-1 gap-3">
                <Panel disabled={saving} classNames="space-y-3" title={"Basic Information"}>
                    <div className=" grid grid-cols-4 gap-3">
                        <FormSearchableDropdown
                            method={WORKSHEET.GET_PUMPERS}
                            isRequired
                            label="Pumper"
                            name="pumper"
                            formik={formik}
                            methodBody={{}}
                            swrKey={WORKSHEET_TAG.GET_PUMPER_DD}
                            swrConfig={{ revalidateIfStale: true }}
                        />
                        <FormInput
                            name={"posting_date"}
                            formik={formik}
                            isRequired
                            type="date"
                            label="Posting Date"
                        />

                        <div className="flex flex-col">
                            <label className="text-sm font-medium">
                                Total Receivable
                            </label>
                            <Input
                                className="!opacity-100"
                                disabled
                                value={formattedDifference}
                            />
                        </div>

                    </div>
                </Panel>

                <Panel disabled={saving} title={"Pump Assignments"}>
                    <div className="grid grid-cols-4 gap-3">
                        <FormDropDown
                            isRequired
                            label="Pump"
                            name="pump"
                            isDisabled={!postingDate}
                            formik={pumpAssignmentFormik}
                            method={WORKSHEET.GET_PUMPS_DD}
                            swrKey={WORKSHEET_TAG.PUMPS_DD}
                            swrConfig={{ revalidateIfStale: true }} />

                        <FormInput
                            isRequired
                            label="In Reading"
                            name="in_reading"
                            isDisabled={!postingDate}
                            type="number"
                            formik={pumpAssignmentFormik}
                        />

                        <FormInput
                            label="Out Reading"
                            name="out_reading"
                            type="number"
                            isDisabled={!postingDate}
                            formik={pumpAssignmentFormik}
                            isRequired />

                        <FormInput
                            label="Tested Quantity"
                            name="tested_qty"
                            type="number"
                            formik={pumpAssignmentFormik}
                        />

                    </div>

                    <div className="flex justify-end w-full gap-3 mt-3">
                        <Button
                            disabled={pumpLineLoading || !postingDate}
                            size={"sm"}
                            className="flex pl-2"
                            variant={"outline"}
                            onClick={pumpAssignmentFormik.submitForm}>
                            {
                                pumpLineLoading ? <Loader2 className="animate-spin h-4" /> :
                                    <Plus className="h-4" />
                            }
                            Add Line
                        </Button>
                    </div>

                    <PumpAssignmentsTable parentFormik={formik} postingDate={get(formik, 'values.posting_date')} />

                </Panel>

                <Panel disabled={saving} title={"Other Sales"}>
                    <OtherSalesLinesTable parentLoading={saving} parentFormik={formik} />
                </Panel>

                <Panel disabled={saving} title={"Payments"}>
                    <div className="grid grid-cols-4 gap-3">
                        <FormDropDown
                            isRequired
                            label="Mode of Payment"
                            name="type"
                            method={WORKSHEET.GET_MOD_OF_PAYMENTS}
                            methodBody={{}}
                            swrKey="worksheet-line-mod"
                            formik={worksheetLineFormik}
                            swrConfig={{ revalidateIfStale: true }}
                        />

                        <FormSearchableDropdown
                            isRequired
                            label="Customer"
                            name="customer"
                            formik={worksheetLineFormik}
                            method={COMMON.SEARCH}
                            swrKey={WORKSHEET_TAG.NEW_CUSTOMER_DD}
                            methodBody={{
                                "doctype": "Customer",
                                "reference_doctype": "Sales Invoice",
                                "page_length": 10

                            }}
                            swrConfig={{ revalidateIfStale: true }} />

                        <FormInput
                            label="Total"
                            name={"total"}
                            type="number"
                            formik={worksheetLineFormik}
                            isRequired />

                        <FormTextArea
                            label="Remarks"
                            name={"remarks"}
                            formik={worksheetLineFormik} />
                    </div>

                    <div className="flex justify-end w-full gap-3 mt-3">
                        <Button
                            disabled={customerNameLoading}
                            size={"sm"}
                            className="flex pl-2"
                            variant={"outline"}
                            onClick={worksheetLineFormik.submitForm}>
                            {
                                customerNameLoading ? <Loader2 className="animate-spin h-4" /> :
                                    <Plus className="h-4" />
                            }
                            Add Line
                        </Button>
                    </div>

                    <WorksheetLinesTable parentFormik={formik} />
                </Panel>
            </div>
        </>
    )
}

export default NewWorksheet

const workSheetLineTypes = [
    {
        "label": "Credit",
        "value": "Credit"
    },
    {
        "label": "Cash",
        "value": "Cash"
    },
    {
        "label": "Bulk",
        "value": "Bulk"
    }
]

const alertMarkUp = (
    <Alert className="bg-yellow-50 mb-3">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle className=" font-bold">Warning</AlertTitle>
        <AlertDescription>
            Posting date is required before proceeding with pump assignment.
        </AlertDescription>
    </Alert>
)