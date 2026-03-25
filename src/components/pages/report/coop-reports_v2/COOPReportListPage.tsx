import { CustomTable } from "@/components/common/custom-table/CustomTable"
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { Panel } from "@/components/common/panel/Panel"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts.ts";
import { COOP_REPORT_TAGS, COOP_REPORT_V2_TAGS } from "@/consts/tag.consts"
import { ColumnDef } from "@tanstack/react-table"
import { useFormik } from "formik";
import { useFrappeGetDocList } from "frappe-react-hooks"
import { get } from "lodash";
import moment from "moment";
import { useNavigate, useParams } from "react-router-dom"

const initialArgs = {
    fields: ["*"],
    orderBy: {
        field: 'creation',
        order: 'desc',
    },
}

export const COOPReportListPage = () => {
    const { report_type } = useParams()
    const navigate = useNavigate()
    const { sortHandler, linkHandler, cellHandler, badgeHandler } = useCustomTable()
    const { payload, setRequestData } = useRequestData();

    const payloadArgs = {
        ...payload.args,
        "filters": [...get(payload, 'args.filters', []), ["report_type", "=", report_type as any]]
    }

    const swrKey = COOP_REPORT_V2_TAGS.GET_FORM_REPORT_LIST + "-" + report_type

    const {
        data = [],
        isLoading,
        isValidating,
    } = useFrappeGetDocList<any>("COOP Form Report V2", payloadArgs, payload.swrKey)

    const isPageLoding = useIsLoading(isLoading, isValidating)

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        navigate(`/app/report/coop-report-v2/${report_type}/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "report_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Report Date'
                })
            },
        },
        {
            accessorKey: "report_category",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Report Category'
                })
            },
        },
        {
            accessorKey: "floor_stock_reconciliation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Start Reconciliation'
                })
            },
        },
        {
            accessorKey: "ceiling_stock_reconciliation",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'End Reconciliation'
                })
            },
            cell(ctx) {
                if (!ctx.getValue()) {
                    return "N/A"
                }

                return ctx.getValue()
            }
        },
        {
            accessorKey: "start_date_time",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Start Date & Time'
                })
            },
            cell(ctx) {
                if (!ctx.getValue()) {
                    return "N/A"
                }
                let value = moment(ctx.getValue() as any).format('YYYY-MM-DD, hh:mm A')
                return (
                    <div className="flex justify-end">
                        {value}
                    </div>
                )
            }
        },
        {
            accessorKey: "end_date_time",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'End Date & Time',
                    align: "end"
                })
            },
            cell(ctx) {
                if (!ctx.getValue()) {
                    return "N/A"
                }

                let value = moment(ctx.getValue() as any).format('YYYY-MM-DD, hh:mm A')
                return (
                    <div className="flex justify-end">
                        {value}
                    </div>
                )
            }
        },
        {
            accessorKey: "docstatus",
            header: "Doc. Status",
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: docStatusColorSchema,
                    mapper: docStatusMapper
                })
            },
        },
    ]

    const formik = useFormik({
        initialValues: {
        },
        onSubmit: () => { },
    })

    const tableFilters: CustomTableFilterType[] = [
        {
            label: "Report Date",
            fieldName: "report_date",
            filterCondition: ["report_date", "="],
            element: <FormInput type="date" placeholder="Report Date" formik={formik} name="report_date" />
        },
        {
            label: "Report Category",
            fieldName: "report_category",
            filterCondition: ["report_category", "="],
            element: <FormDropDown options={
                [{
                    label: "Other",
                    value: "Other"
                }, {
                    label: "Fuel",
                    value: "Fuel"
                }
                ]
            } placeholder="Report Category" formik={formik} name="report_category" />
        },
    ]

    return (
        <div className="flex gap-3 flex-col">
            <Panel>
                <CustomTable isLoading={isPageLoding}
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: tableFilters,
                        swrKeyPrefix: swrKey,
                        setRequestData
                    }}
                    pagination={false}
                    columns={columns} data={data || []} />
            </Panel>
        </div>
    )
}