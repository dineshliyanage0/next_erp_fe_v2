import { CustomTable } from "@/components/common/custom-table/CustomTable.tsx";
import FormDatePicker from "@/components/common/form-components/FormDatePicker.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useCustomTable } from "@/components/hooks/useCustomTable.tsx";
import { Button } from "@/components/ui/button.tsx";
import { SHIFT } from "@/consts/methods.consts";
import { SEARCH_TAGS, SHIFT_TAG } from "@/consts/tag.consts";
import { customeJsonParser } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useFormik } from "formik";
import { useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import _, { cloneDeep, get, isArray, size } from "lodash";
import { Plus } from "lucide-react";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import { useEffect } from "react";

const NewShiftPage = () => {
    const { actionHandler } = useCustomTable()
    const navigate = useNavigate();
    const { sortHandler } = useCustomTable()

    const { call: getPumpDetailsCall } = useFrappePostCall(SHIFT.GET_PUMP_DETAILS)
    const { data } = useFrappeGetCall(SHIFT.SEARCH_STOCK_RECONCILIATION)
    const { call, loading } = useFrappePostCall(SHIFT.CREATE, {
        invalidateKeys: [SHIFT_TAG.SHIFT_LIST]
    });

    const stockReconcilliationList = _.get(data, "message", [])
    const stockReconcilliation = _.get(data, ["message", 0, 'value'])

    const formik = useFormik({
        initialValues: { shift_date: new Date() },
        validationSchema: Yup.object({
            shift_date: Yup.string().required("Date is required"),
            shift_period: Yup.string().required("Period is required"),
            stock_reconciliation: Yup.string().required("Stock Reconciliation is required"),
        }),
        onSubmit: (values) => {
            if (!(isArray(get(values, 'shift_lines')) && size(get(values, 'shift_lines', [])) > 0)) {
                toast.warning('Please assign at least one employee')
                return
            }

            const modifiedValues = {
                ...values,
                shift_date: moment(get(values, 'shift_date')).format('YYYY-MM-DD'),
            }

            toast.promise(call({ payload: modifiedValues }), {
                loading: 'Saving...',
                error: (error: any) => {
                    const serverMessages = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return message?.message || error.message || "An error occurred";
                },
                success(response) {
                    navigate(`/app/shift/${get(response, 'message.name')}`, { replace: true })
                    return "Shift has been created successfully.";
                },
                finally() {
                    return
                },
            });
        }
    });

    const childFormik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            pumper: Yup.string().required("Pumper is required"),
            pump: Yup.string().required("Pump is required"),
        }),
        onSubmit: async (values: any) => {
            const indexIfExistsPump = get(formik.values, 'shift_lines', []).findIndex((item: any) => item.pump == values.pump)

            if (indexIfExistsPump >= 0) {
                toast.warning('This Pump already assign to a pumper')
                return
            }

            try {
                const pumpDetailsResponse = await getPumpDetailsCall({
                    pump: get(values, 'pump'),
                    pumper: get(values, 'pumper')
                })
                const pumpDetails = get(pumpDetailsResponse, 'message', {})
                const lines: any = get(formik.values, 'shift_lines', [])
                formik.setFieldValue('shift_lines', [...lines, { ...values, ...pumpDetails }])
                childFormik.resetForm()

            } catch (error: any) {
                const serverMessages = get(error, '_server_messages', {})
                const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                const message = customeJsonParser(jsonParsedServerMessage[0], 'An error occurred')
                toast.error(get(message, 'message', ''))
            }
        }
    });

    useEffect(() => {
        if (data) {
            formik.setFieldValue("stock_reconciliation", stockReconcilliation)
        }
    }, [data])

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: 'default'
        },
        {
            text: "Cancel",
            onClick: () => {
                formik.resetForm()
            },
            buttonVariant: 'destructive'
        }
    ]

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "pumper_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pumper',
                })
            },
        },
        {
            accessorKey: "item_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Item',
                })
            },
            // cell(ctx) {
            //     return linkHandler({
            //         context: ctx,
            //         onClick: () => {
            //             navigate(`/app/item-master/${get(ctx.row.original,'item_code')}`)
            //         }
            //     })
            // }
        },
        {
            accessorKey: "pump_name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Pump Code',
                })
            },

        },
        {
            accessorKey: "in_reading",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'In Reading',
                })
            },
        },
        {
            id: "actions",
            header(ctx) {
                return sortHandler({
                    align: "end",
                    context: ctx,
                    text: 'Actions',
                })
            },
            cell(ctx) {
                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete",
                                onClick: () => {
                                    let items = cloneDeep(get(formik.values, 'shift_lines', []))
                                    const index = ctx.row.index
                                    items.splice(index, 1);
                                    formik.setFieldValue('shift_lines', items)
                                }
                            }
                        ])}
                    </div>
                )
            }
        },
    ]


    return (
        <>
            <PageHeader isLoading={loading} enableBackButton title="Shift" subtitle="fuel Management"
                actions={pageActions} />

            <div className="grid grid-cols-2 gap-3">
                <Panel disabled={loading} classNames="space-y-3" title={"Shift Information"}>
                    <FormDatePicker isRequired label="Date" formik={formik} name="shift_date" />
                    <FormDropDown isRequired label="Period" name="shift_period"
                        formik={formik} method={SHIFT.GET_SHIFT_PERIOD}
                        swrConfig={{ revalidateIfStale: true }} />

                    <FormSearchableDropdown isRequired label="Stock Reconciliation" name="stock_reconciliation"
                        formik={formik} options={stockReconcilliationList} methodBody={{}}
                        swrConfig={{ revalidateIfStale: true }} />
                </Panel>

                <Panel disabled={loading} title={"Extra Information"}>
                    <FormTextArea rows={5} label="Remarks" name="remarks" formik={formik} />
                </Panel>
            </div>

            <div className="mt-3">
                <Panel disabled={loading} title="Assigned Employees">
                    <div className="grid grid-cols-4 gap-3">
                        <FormSearchableDropdown
                            isRequired
                            label="Pumper"
                            name="pumper"
                            formik={childFormik}
                            method={SHIFT.SEARCH_PUMPER}
                            methodBody={{}}
                            swrKey={SEARCH_TAGS.PUMPERS}
                            swrConfig={{ revalidateIfStale: true }} />

                        <FormSearchableDropdown
                            isRequired
                            label="Fuel Pump"
                            name="pump"
                            formik={childFormik}
                            method={SHIFT.SEARCH_PUMP}
                            swrKey={SEARCH_TAGS.PUMPS}
                            methodBody={{}}
                            swrConfig={{ revalidateIfStale: true }} />
                    </div>

                    <div className="flex justify-end w-full gap-3 mt-3">
                        <Button size={"sm"} className="flex pl-2" variant={"outline"}
                            onClick={childFormik.submitForm}>
                            <Plus className="h-4" /> Add Line
                        </Button>
                    </div>

                    <CustomTable disableExport isLoading={loading} searchable={false} showColumnFilters={false} columns={columns}
                        data={get(formik.values, 'shift_lines', [])} pagination={false} />
                </Panel>
            </div>
        </>
    )
}

export default NewShiftPage