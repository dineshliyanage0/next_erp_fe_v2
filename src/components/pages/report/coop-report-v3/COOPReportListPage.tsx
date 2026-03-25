import { CustomTable } from "@/components/common/custom-table/CustomTable"
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { Panel } from "@/components/common/panel/Panel"
import { useCustomTable } from "@/components/hooks/useCustomTable"
import useIsLoading from "@/components/hooks/useIsLoading"
import { useRequestData } from "@/components/hooks/useRequestData";
import { CustomTableFilterType } from "@/components/hooks/useTableFilters";
import { Badge } from "@/components/ui/badge";
import { docStatusColorSchema, docStatusMapper, trueFalseTypoMapper, yesNoColorSchemaV3 } from "@/consts/schema.consts.ts";
import { COOP_REPORT_TAGS, COOP_REPORT_V2_TAGS, COOP_REPORT_V3_TAGS } from "@/consts/tag.consts"
import { BADGE_CLASSES, dateFormatter } from "@/utils/utils";
import { ColumnDef } from "@tanstack/react-table"
import clsx from "clsx";
import { useFormik } from "formik";
import { useFrappeGetDocList } from "frappe-react-hooks"
import { get } from "lodash";
import moment from "moment";
import { useNavigate, useParams } from "react-router-dom"

const initialArgs = {
    limit: 1000000,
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

    const swrKey = COOP_REPORT_V3_TAGS.GET_FORM_REPORT_LIST + "-" + report_type

    const {
        data = [],
        isLoading,
        isValidating,
    } = useFrappeGetDocList<any>("COOP Form Report V3", payloadArgs, payload.swrKey)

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
                        navigate(`/app/report/coop-report-v3/${report_type}/${ctx.getValue()}`)
                    }
                })
            }
        },
        {
            accessorKey: "start_date",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Start Date '
                })
            },
            cell(ctx) {
                if (!ctx.getValue()) {
                    return "N/A"
                }
                let value = moment(ctx.getValue() as any).format('YYYY-MM-DD, hh:mm A')
                return (
                    <div className="flex justify-start">
                        {value}
                    </div>
                )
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
            accessorKey: "start_time",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Start Time'
                })
            },
            cell(ctx) {
                const value = get(ctx.row.original, 'start_time')
                if (value) return moment(value, "HH:mm:ss").format('hh:mm A')
                return 'N/A'
            },
        },
        {
            accessorKey: "end_time",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'End Time'
                })
            },
            cell(ctx) {
                const value = get(ctx.row.original, 'end_time')
                if (value) return moment(value, "HH:mm:ss").format('hh:mm A')
                return 'N/A'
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
        // {
        //     accessorKey: "floor_stock_reconciliation",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'Start Reconciliation'
        //         })
        //     },
        // },
        // {
        //     accessorKey: "ceiling_stock_reconciliation",
        //     header(ctx) {
        //         return sortHandler({
        //             context: ctx,
        //             text: 'End Reconciliation'
        //         })
        //     },
        //     cell(ctx) {
        //         if (!ctx.getValue()) {
        //             return "N/A"
        //         }

        //         return ctx.getValue()
        //     }
        // },
        {
            accessorKey: "initial_report",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Initial Report'
                })
            },
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: yesNoColorSchemaV3,
                    mapper: trueFalseTypoMapper
                })
            },
        },
        {
            accessorKey: "docstatus",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Doc. Status',
                    align: 'end'
                })
            },
            cell(ctx) {
                // return badgeHandler({
                //     context: ctx,
                //     colorSchema: docStatusColorSchema,
                //     mapper: docStatusMapper,

                // })
                return (
                    <div className={clsx('flex justify-end items-end')}>
                        <Badge className={clsx(
                            BADGE_CLASSES[docStatusColorSchema[ctx.getValue() as any]])}>
                            {docStatusMapper[ctx.getValue() as any]}
                        </Badge>
                    </div>
                )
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
                <CustomTable
                    virtualized
                    containerClassName="overflow-y-auto max-h-[calc(100vh-216px)]"
                    isLoading={isPageLoding}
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